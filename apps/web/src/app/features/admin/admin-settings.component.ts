import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">SYSTEM CONFIGURATION</p>
        <h1>Platform Settings</h1>
        <p>Manage service areas, GPS tracking intervals, and payment gateway toggles.</p>
      </div>
    </div>

    <div class="ui-card settings-card">
      <div class="ui-form-grid">
        <label class="ui-field">
          Platform Name
          <input class="ui-input" [(ngModel)]="formState.companyName">
        </label>
        <label class="ui-field">
          Support Email
          <input class="ui-input" [(ngModel)]="formState.supportEmail">
        </label>
        <label class="ui-field full">
          Active Service Areas
          <input class="ui-input" [(ngModel)]="formState.serviceAreas">
        </label>
        <label class="ui-field">
          GPS Update Interval (seconds)
          <input class="ui-input" type="number" [(ngModel)]="formState.gpsIntervalSeconds">
        </label>
        <label class="ui-field">
          Stale Location Threshold (minutes)
          <input class="ui-input" type="number" [(ngModel)]="formState.staleLocationMinutes">
        </label>
      </div>

      <div class="toggles">
        <label class="toggle-item">
          <input type="checkbox" [(ngModel)]="formState.paystackEnabled">
          <span>Enable Paystack checkout &amp; webhook verification</span>
        </label>
        <label class="toggle-item">
          <input type="checkbox" [(ngModel)]="formState.flutterwaveEnabled">
          <span>Enable Flutterwave checkout &amp; webhook verification</span>
        </label>
      </div>

      @if (saved()) {
        <div class="ui-alert success">System settings saved.</div>
      }

      <button type="button" class="btn-primary" (click)="save()">Save settings</button>
    </div>
  `,
  styles: [`
    .settings-card {
      max-width: 760px;
      display: grid;
      gap: 18px;
    }

    .toggles {
      display: grid;
      gap: 10px;
    }

    .toggle-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 600;
      color: var(--ink);
    }

    .settings-card .btn-primary {
      justify-self: start;
    }
  `],
})
export class AdminSettingsComponent {
  private readonly store = inject(PlatformStoreService);
  readonly saved = signal(false);
  formState = { ...this.store.settings() };

  save() {
    this.store.updateSettings(this.formState);
    this.saved.set(true);
  }
}
