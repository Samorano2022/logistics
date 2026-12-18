import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">DELIVERY DETAILS</p>
        <h1>{{ job().trackingNumber || 'Delivery Details' }}</h1>
        <p>Inspect recipient instructions and advance pickup/transit milestones.</p>
      </div>
      <a routerLink="/driver/assignments" class="btn-outline btn-sm">← Back to jobs</a>
    </div>

    @if (job(); as current) {
      <div class="ui-grid-sidebar">
        <article class="ui-card detail-card">
          <div class="row-top">
            <span class="ui-badge info">{{ current.status.replace('_', ' ') }}</span>
            <strong>{{ current.weightKg }} kg · {{ current.packageDescription }}</strong>
          </div>

          <div class="stops">
            <div>
              <span class="muted small">Pickup Location</span>
              <p>{{ current.pickupAddress }}</p>
            </div>
            <div>
              <span class="muted small">Destination Location</span>
              <p>{{ current.deliveryAddress }}</p>
            </div>
            <div>
              <span class="muted small">Recipient Contact</span>
              <p>{{ current.recipientName }} · {{ current.recipientPhone }}</p>
            </div>
          </div>

          <div class="milestone-actions">
            <button
              type="button"
              class="btn-secondary btn-sm"
              (click)="store.updateAssignmentStatus(current.id, 'PICKED_UP')"
            >
              Mark Picked Up
            </button>
            <button
              type="button"
              class="btn-primary btn-sm"
              (click)="store.updateAssignmentStatus(current.id, 'IN_TRANSIT')"
            >
              Mark In Transit
            </button>
            <a routerLink="/driver/confirm" class="btn-outline btn-sm">
              Complete &amp; Submit POD →
            </a>
          </div>
        </article>

        <article class="ui-card">
          <h2>Driver Checklist</h2>
          <ul class="checklist">
            <li>Verify package weight &amp; label match {{ current.trackingNumber }}.</li>
            <li>Enable active GPS broadcast before departing pickup point.</li>
            <li>Collect recipient OTP or signature before marking delivered.</li>
          </ul>
          <a routerLink="/driver/navigation" class="btn-primary btn-sm">Open Route Navigation</a>
        </article>
      </div>
    } @else {
      <div class="ui-card">
        <p class="muted">Delivery assignment not found. Return to Assignments to pick an active job.</p>
      </div>
    }
  `,
  styles: [`
    .detail-card {
      display: grid;
      gap: 18px;
    }

    .row-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }

    .stops {
      display: grid;
      gap: 14px;
    }

    .stops p {
      margin: 4px 0 0;
      font-weight: 600;
      color: var(--ink);
    }

    .milestone-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    h2 {
      margin: 0 0 12px;
      font-size: 17px;
      color: var(--ink);
    }

    .checklist {
      margin: 0 0 18px;
      padding-left: 18px;
      display: grid;
      gap: 8px;
      font-size: 13px;
      color: var(--muted);
    }
  `],
})
export class DriverDeliveryDetailComponent {
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PlatformStoreService);

  private readonly jobId = toSignal(
    this.route.paramMap.pipe(map(p => p.get('id'))),
    { initialValue: null },
  );

  readonly job = computed(() => {
    const id = this.jobId();
    const list = this.store.driverAssignments();
    return list.find(a => a.id === id) ?? list[0] ?? null;
  });
}
