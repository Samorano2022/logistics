import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">DRIVER DIRECTORY</p>
        <h1>Driver Management</h1>
        <p>Review driver verification status, availability, and completed deliveries.</p>
      </div>
    </div>

    <div class="ui-card">
      <div class="ui-table-wrap">
        <table class="ui-table">
          <thead>
            <tr>
              <th>Driver</th>
              <th>License #</th>
              <th>Verification</th>
              <th>Availability</th>
              <th>Completed Jobs</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (drv of store.drivers(); track drv.id) {
              <tr>
                <td>
                  <strong>{{ drv.fullName }}</strong>
                  <div class="muted small">{{ drv.phone }}</div>
                </td>
                <td>{{ drv.licenseNumber }}</td>
                <td>
                  <span class="ui-badge" [ngClass]="drv.verificationStatus === 'VERIFIED' ? 'success' : 'warning'">
                    {{ drv.verificationStatus }}
                  </span>
                </td>
                <td>
                  <span class="ui-badge" [ngClass]="drv.availabilityStatus === 'OFFLINE' ? 'neutral' : 'info'">
                    {{ drv.availabilityStatus.replace('_', ' ') }}
                  </span>
                </td>
                <td>{{ drv.completedDeliveries }}</td>
                <td>
                  <button
                    type="button"
                    class="btn-outline btn-sm"
                    (click)="store.toggleDriverVerification(drv.id)"
                  >
                    {{ drv.verificationStatus === 'VERIFIED' ? 'Mark Pending' : 'Verify Driver' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminDriversComponent {
  readonly store = inject(PlatformStoreService);
}
