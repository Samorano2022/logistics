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
        <p class="eyebrow">COURIER ACCOUNT</p>
        <h1>Driver Profile</h1>
        <p>Manage driver license details, phone number, and assigned vehicle.</p>
      </div>
    </div>

    <form class="ui-card profile-card" [formGroup]="form" (ngSubmit)="save()">
      <div class="ui-form-grid">
        <label class="ui-field">
          Full Name
          <input class="ui-input" formControlName="fullName">
        </label>
        <label class="ui-field">
          Phone Number
          <input class="ui-input" formControlName="phone">
        </label>
        <label class="ui-field">
          License Number
          <input class="ui-input" formControlName="licenseNumber">
        </label>
        <label class="ui-field">
          Assigned Vehicle
          <input class="ui-input" formControlName="vehicleLabel">
        </label>
      </div>

      @if (saved()) {
        <div class="ui-alert success">Driver profile updated.</div>
      }

      <button type="submit" class="btn-primary">Save changes</button>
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
export class DriverProfileComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  readonly saved = signal(false);

  readonly form = this.fb.nonNullable.group({
    fullName: [this.auth.user()?.fullName ?? '', Validators.required],
    phone: [this.auth.user()?.phone ?? '', Validators.required],
    licenseNumber: [this.auth.user()?.licenseNumber ?? 'LAG-DRV-88412', Validators.required],
    vehicleLabel: [this.auth.user()?.vehicleLabel ?? 'Toyota Hiace Van · KJA-482XL'],
  });

  save() {
    if (this.form.invalid) return;
    this.auth.updateProfile(this.form.getRawValue());
    this.saved.set(true);
  }
}
