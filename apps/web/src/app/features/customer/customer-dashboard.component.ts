import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { PlatformStoreService } from '../../core/platform-store.service';
import { RouteMapComponent } from '../../shared/route-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, DecimalPipe, RouteMapComponent],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">CUSTOMER WORKSPACE</p>
        <h1>Welcome back, {{ auth.user()?.fullName }}</h1>
        <p>Monitor active deliveries, manage saved pickup addresses, and complete payments.</p>
      </div>
      <a class="btn-primary" routerLink="/book">+ New delivery booking</a>
    </div>

    <div class="ui-kpi-grid">
      <div class="ui-kpi">
        <span class="ui-kpi-label">Total Shipments</span>
        <strong class="ui-kpi-value">{{ store.orders().length }}</strong>
        <span class="ui-kpi-hint">Across domestic &amp; express</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Active In Transit</span>
        <strong class="ui-kpi-value">{{ activeCount() }}</strong>
        <span class="ui-kpi-hint">Real-time GPS enabled</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Saved Addresses</span>
        <strong class="ui-kpi-value">{{ store.addresses().length }}</strong>
        <span class="ui-kpi-hint">Ready for 1-click booking</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Total Spent</span>
        <strong class="ui-kpi-value">NGN {{ totalSpent() | number:'1.0-0' }}</strong>
        <span class="ui-kpi-hint">Verified Paystack &amp; Flutterwave</span>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <article class="ui-card">
        <div class="card-head">
          <h2>Recent Deliveries</h2>
          <a routerLink="/customer/orders" class="small">View all →</a>
        </div>
        <div class="ui-table-wrap">
          <table class="ui-table">
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Destination</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (order of store.orders().slice(0, 5); track order.trackingNumber) {
                <tr>
                  <td><strong>{{ order.trackingNumber }}</strong></td>
                  <td>{{ order.deliveryAddress }}</td>
                  <td>
                    <span class="ui-badge" [ngClass]="badgeClass(order.status)">
                      {{ order.status.replace('_', ' ') }}
                    </span>
                  </td>
                  <td>{{ order.currency }} {{ order.quotedAmount | number:'1.0-0' }}</td>
                  <td>
                    <a [routerLink]="['/track', order.trackingNumber]" class="btn-outline btn-sm">
                      Track
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>

      <article class="ui-card">
        <div class="card-head">
          <h2>Active Shipment Preview</h2>
          @if (activeOrder(); as active) {
            <a [routerLink]="['/track', active.trackingNumber]" class="small">Full map →</a>
          }
        </div>
        @if (activeOrder(); as active) {
          <app-route-map
            [compact]="true"
            [originLabel]="active.pickupAddress"
            [destinationLabel]="active.deliveryAddress"
            [lat]="active.lastLocation?.lat"
            [lng]="active.lastLocation?.lng"
          />
          <div class="preview-meta">
            <strong>{{ active.trackingNumber }}</strong>
            <span class="muted small">ETA: {{ active.estimatedDeliveryAt | date:'medium' }}</span>
          </div>
        } @else {
          <p class="muted small">No active shipments right now. Create a booking to start tracking.</p>
        }
      </article>
    </div>
  `,
  styles: [`
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      gap: 10px;
    }

    .card-head h2 {
      margin: 0;
      font-size: 18px;
      color: var(--ink);
    }

    .card-head a {
      color: var(--brand);
      font-weight: 700;
      text-decoration: none;
    }

    .preview-meta {
      margin-top: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
  `],
})
export class CustomerDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly store = inject(PlatformStoreService);

  readonly activeCount = computed(
    () => this.store.orders().filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length,
  );
  readonly totalSpent = computed(() =>
    this.store.orders().reduce((sum, o) => sum + (o.quotedAmount || 0), 0),
  );
  readonly activeOrder = computed(
    () => this.store.orders().find(o => o.status === 'IN_TRANSIT') ?? this.store.orders()[0] ?? null,
  );

  ngOnInit() {
    this.store.syncFromApi();
  }

  badgeClass(status: string): string {
    if (status === 'DELIVERED') return 'success';
    if (status === 'IN_TRANSIT' || status === 'ASSIGNED') return 'info';
    if (status === 'CANCELLED') return 'danger';
    return 'warning';
  }
}
