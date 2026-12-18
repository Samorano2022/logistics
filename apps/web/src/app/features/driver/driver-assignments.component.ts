import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">DISPATCH QUEUE</p>
        <h1>Driver Assignments</h1>
        <p>Accept or decline assigned deliveries and view pickup/drop-off addresses.</p>
      </div>
    </div>

    <div class="assignment-list">
      @for (job of store.driverAssignments(); track job.id) {
        <article class="ui-card job-card">
          <div class="job-head">
            <div>
              <strong>{{ job.trackingNumber }}</strong>
              <span class="muted small"> · Assigned {{ job.assignedAt | date:'shortTime' }}</span>
            </div>
            <span class="ui-badge" [ngClass]="job.status === 'DELIVERED' ? 'success' : job.status === 'REJECTED' ? 'danger' : 'info'">
              {{ job.status.replace('_', ' ') }}
            </span>
          </div>

          <div class="ui-grid-2">
            <div>
              <span class="muted small">Pickup</span>
              <p>{{ job.pickupAddress }}</p>
            </div>
            <div>
              <span class="muted small">Drop-off ({{ job.recipientName }})</span>
              <p>{{ job.deliveryAddress }}</p>
            </div>
          </div>

          <div class="job-foot">
            <span class="small">
              {{ job.packageDescription }} · {{ job.weightKg }} kg · Payout: <strong>NGN {{ job.payoutAmount | number:'1.0-0' }}</strong>
            </span>

            <div class="job-btns">
              @if (job.status === 'PENDING') {
                <button type="button" class="btn-primary btn-sm" (click)="store.updateAssignmentStatus(job.id, 'ACCEPTED')">
                  Accept
                </button>
                <button type="button" class="btn-danger btn-sm" (click)="store.updateAssignmentStatus(job.id, 'REJECTED')">
                  Reject
                </button>
              }
              <a [routerLink]="['/driver/deliveries', job.id]" class="btn-outline btn-sm">
                Open details →
              </a>
            </div>
          </div>
        </article>
      }
    </div>
  `,
  styles: [`
    .assignment-list {
      display: grid;
      gap: 16px;
    }

    .job-card {
      display: grid;
      gap: 14px;
    }

    .job-head,
    .job-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .job-card p {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--ink);
    }

    .job-btns {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  `],
})
export class DriverAssignmentsComponent {
  readonly store = inject(PlatformStoreService);
}
