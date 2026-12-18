import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">ACCOUNT SETTINGS</p>
        <h1>Customer Profile</h1>
        <p>Update contact details and notification preferences.</p>
      </div>
    </div>

    <form class="ui-card profile-card" [formGroup]="form" (ngSubmit)="saveProfile()">
      <div class="ui-form-grid">
        <label class="ui-field">
          Full name
          <input class="ui-input" formControlName="fullName">
        </label>
        <label class="ui-field">
          Email address
          <input class="ui-input" type="email" formControlName="email">
        </label>
        <label class="ui-field">
          Phone number
          <input class="ui-input" formControlName="phone">
        </label>
        <label class="ui-field">
          Default delivery address
          <input class="ui-input" formControlName="defaultAddress">
        </label>
      </div>

      @if (saved()) {
        <div class="ui-alert success">Profile preferences updated.</div>
      }

      <button type="submit" class="btn-primary">Save profile</button>
    </form>
  `,
  styles: [`
    .profile-card {
      max-width: 720px;
      display: grid;
      gap: 18px;
    }

    .profile-card .btn-primary {
      justify-self: start;
    }
  `],
})
export class CustomerProfileComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  readonly saved = signal(false);

  readonly form = this.fb.nonNullable.group({
    fullName: [this.auth.user()?.fullName ?? '', Validators.required],
    email: [this.auth.user()?.email ?? '', [Validators.required, Validators.email]],
    phone: [this.auth.user()?.phone ?? '', Validators.required],
    defaultAddress: [this.auth.user()?.defaultAddress ?? ''],
  });

  saveProfile() {
    if (this.form.invalid) return;
    this.auth.updateProfile(this.form.getRawValue());
    this.saved.set(true);
  }
}
