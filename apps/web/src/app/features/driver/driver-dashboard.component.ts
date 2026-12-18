import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">DRIVER PWA</p>
        <h1>Hi, {{ auth.user()?.fullName }}</h1>
        <p>{{ auth.user()?.vehicleLabel || 'Verified Sammy Logistics Courier' }}</p>
      </div>
      <button
        type="button"
        [class]="available() ? 'btn-primary' : 'btn-outline'"
        (click)="available.set(!available())"
      >
        {{ available() ? '● Online & Accepting Jobs' : '○ Offline' }}
      </button>
    </div>

    <div class="ui-kpi-grid">
      <div class="ui-kpi">
        <span class="ui-kpi-label">Active Assignments</span>
        <strong class="ui-kpi-value">{{ activeJobs().length }}</strong>
        <span class="ui-kpi-hint">Pending or in transit</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Pending Acceptance</span>
        <strong class="ui-kpi-value">{{ pendingJobs().length }}</strong>
        <span class="ui-kpi-hint">Requires confirmation</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Today's Earnings</span>
        <strong class="ui-kpi-value">NGN {{ earnings() | number:'1.0-0' }}</strong>
        <span class="ui-kpi-hint">Estimated payouts</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">GPS Status</span>
        <strong class="ui-kpi-value">{{ available() ? 'Ready' : 'Paused' }}</strong>
        <span class="ui-kpi-hint">5–10s moving interval</span>
      </div>
    </div>

    <div class="ui-grid-2">
      <article class="ui-card">
        <h2>Current Active Job</h2>
        @if (activeJob(); as job) {
          <div class="job-box">
            <div class="job-top">
              <strong>{{ job.trackingNumber }}</strong>
              <span class="ui-badge info">{{ job.status.replace('_', ' ') }}</span>
            </div>
            <p class="small"><strong>Pickup:</strong> {{ job.pickupAddress }}</p>
            <p class="small"><strong>Drop-off:</strong> {{ job.deliveryAddress }}</p>
            <div class="job-actions">
              <a [routerLink]="['/driver/deliveries', job.id]" class="btn-primary btn-sm">
                Delivery Details
              </a>
              <a routerLink="/driver/gps" class="btn-secondary btn-sm">
                GPS Controls
              </a>
              <a routerLink="/driver/confirm" class="btn-outline btn-sm">
                Confirm Delivery
              </a>
            </div>
          </div>
        } @else {
          <p class="muted">No active delivery right now.</p>
        }
      </article>

      <article class="ui-card">
        <h2>Quick Actions</h2>
        <div class="quick-grid">
          <a routerLink="/driver/assignments" class="quick-tile">
            <strong>View Assignments</strong>
            <span>Accept or reject incoming jobs</span>
          </a>
          <a routerLink="/driver/navigation" class="quick-tile">
            <strong>Open Navigation</strong>
            <span>Preview route &amp; launch Google Maps</span>
          </a>
          <a routerLink="/driver/gps" class="quick-tile">
            <strong>Live GPS Broadcast</strong>
            <span>Share real-time location while active</span>
          </a>
          <a routerLink="/driver/confirm" class="quick-tile">
            <strong>Submit Proof (POD)</strong>
            <span>Recipient OTP, photo &amp; signature</span>
          </a>
        </div>
      </article>
    </div>
  `,
  styles: [`
    h2 {
      margin: 0 0 14px;
      font-size: 18px;
      color: var(--ink);
    }

    .job-box {
      display: grid;
      gap: 8px;
    }

    .job-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .job-box p {
      margin: 0;
      color: var(--muted);
    }

    .job-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 8px;
    }

    .quick-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .quick-tile {
      padding: 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      text-decoration: none;
      color: var(--ink);
      display: grid;
      gap: 4px;
      background: var(--surface);
    }

    .quick-tile:hover {
      border-color: var(--brand);
      background: var(--brand-soft);
    }

    .quick-tile span {
      font-size: 12px;
      color: var(--muted);
    }

    @media (max-width: 560px) {
      .quick-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class DriverDashboardComponent {
  readonly auth = inject(AuthService);
  private readonly store = inject(PlatformStoreService);

  readonly available = signal(true);
  readonly activeJobs = computed(() =>
    this.store.driverAssignments().filter(a => a.status !== 'DELIVERED' && a.status !== 'REJECTED'),
  );
  readonly pendingJobs = computed(() =>
    this.store.driverAssignments().filter(a => a.status === 'PENDING'),
  );
  readonly activeJob = computed(() => this.activeJobs()[0] ?? null);
  readonly earnings = computed(() =>
    this.store.driverAssignments().reduce((sum, a) => sum + a.payoutAmount, 0),
  );
}
