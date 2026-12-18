import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlatformStoreService } from '../../core/platform-store.service';
import { RouteMapComponent } from '../../shared/route-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, DecimalPipe, RouteMapComponent],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">OPERATIONS OVERVIEW</p>
        <h1>Admin Dashboard</h1>
        <p>Live dispatch metrics, fleet readiness, and payment revenue across Sammy Logistics.</p>
      </div>
      <div class="header-actions">
        <a routerLink="/admin/deliveries" class="btn-primary">Assign deliveries</a>
        <a routerLink="/admin/tracking" class="btn-outline">Live fleet map</a>
      </div>
    </div>

    <div class="ui-kpi-grid">
      <div class="ui-kpi">
        <span class="ui-kpi-label">Total Orders</span>
        <strong class="ui-kpi-value">{{ store.orders().length }}</strong>
        <span class="ui-kpi-hint">Active + completed shipments</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Available Drivers</span>
        <strong class="ui-kpi-value">{{ availableDrivers() }} / {{ store.drivers().length }}</strong>
        <span class="ui-kpi-hint">Verified fleet personnel</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Active Vehicles</span>
        <strong class="ui-kpi-value">{{ activeVehicles() }}</strong>
        <span class="ui-kpi-hint">Ready for dispatch</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Verified Revenue</span>
        <strong class="ui-kpi-value">NGN {{ totalRevenue() | number:'1.0-0' }}</strong>
        <span class="ui-kpi-hint">Paystack &amp; Flutterwave</span>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <article class="ui-card">
        <div class="card-head">
          <h2>Orders Requiring Action</h2>
          <a routerLink="/admin/deliveries">Manage all →</a>
        </div>
        <div class="ui-table-wrap">
          <table class="ui-table">
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Destination</th>
                <th>Service</th>
                <th>Status</th>
                <th>Fee</th>
              </tr>
            </thead>
            <tbody>
              @for (order of store.orders(); track order.trackingNumber) {
                <tr>
                  <td><strong>{{ order.trackingNumber }}</strong></td>
                  <td>{{ order.deliveryAddress }}</td>
                  <td>{{ order.serviceLevel }}</td>
                  <td><span class="ui-badge info">{{ order.status.replace('_', ' ') }}</span></td>
                  <td>{{ order.currency }} {{ order.quotedAmount | number:'1.0-0' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>

      <article class="ui-card">
        <div class="card-head">
          <h2>Fleet Snapshot</h2>
          <a routerLink="/admin/tracking">Expand →</a>
        </div>
        <app-route-map
          [compact]="true"
          originLabel="Lagos Dispatch Hub"
          destinationLabel="Ibadan Corridor"
          [lat]="7.3775"
          [lng]="3.947"
        />
        <div class="fleet-list">
          @for (drv of store.drivers(); track drv.id) {
            <div class="fleet-row">
              <div>
                <strong>{{ drv.fullName }}</strong>
                <span class="muted small"> · {{ drv.licenseNumber }}</span>
              </div>
              <span class="ui-badge" [ngClass]="drv.availabilityStatus === 'OFFLINE' ? 'neutral' : 'success'">
                {{ drv.availabilityStatus.replace('_', ' ') }}
              </span>
            </div>
          }
        </div>
      </article>
    </div>
  `,
  styles: [`
    .header-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
    }

    .card-head h2 {
      margin: 0;
      font-size: 18px;
      color: var(--ink);
    }

    .card-head a {
      color: var(--brand);
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
    }

    .fleet-list {
      margin-top: 14px;
      display: grid;
      gap: 10px;
    }

    .fleet-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
    }
  `],
})
export class AdminDashboardComponent implements OnInit {
  readonly store = inject(PlatformStoreService);

  readonly availableDrivers = computed(
    () => this.store.drivers().filter(d => d.availabilityStatus !== 'OFFLINE').length,
  );
  readonly activeVehicles = computed(
    () => this.store.vehicles().filter(v => v.status === 'ACTIVE').length,
  );
  readonly totalRevenue = computed(() =>
    this.store
      .payments()
      .filter(p => p.status === 'SUCCESS')
      .reduce((sum, p) => sum + p.amount, 0),
  );

  ngOnInit() {
    this.store.syncFromApi();
  }
}
