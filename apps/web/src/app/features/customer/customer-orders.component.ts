import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">SHIPMENT HISTORY</p>
        <h1>Your Deliveries</h1>
        <p>Filter past and active orders, inspect details, or jump to live tracking.</p>
      </div>
      <a class="btn-primary" routerLink="/book">+ Book delivery</a>
    </div>

    <div class="ui-card">
      <div class="toolbar">
        <input
          class="ui-input"
          [(ngModel)]="query"
          placeholder="Search by tracking number, recipient, or address..."
        >
        <select class="ui-select status-filter" [(ngModel)]="statusFilter">
          <option value="">All statuses</option>
          <option value="BOOKED">Booked</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="DELIVERED">Delivered</option>
        </select>
      </div>

      <div class="ui-table-wrap">
        <table class="ui-table">
          <thead>
            <tr>
              <th>Tracking #</th>
              <th>Route</th>
              <th>Recipient</th>
              <th>Service</th>
              <th>Status</th>
              <th>Amount</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (order of filtered(); track order.trackingNumber) {
              <tr>
                <td><strong>{{ order.trackingNumber }}</strong></td>
                <td>
                  <div class="route-cell">
                    <span>{{ order.pickupAddress }}</span>
                    <small class="muted">→ {{ order.deliveryAddress }}</small>
                  </div>
                </td>
                <td>{{ order.recipientName }}</td>
                <td>{{ order.serviceLevel }}</td>
                <td>
                  <span class="ui-badge" [ngClass]="order.status === 'DELIVERED' ? 'success' : 'info'">
                    {{ order.status.replace('_', ' ') }}
                  </span>
                </td>
                <td>{{ order.currency }} {{ order.quotedAmount | number:'1.0-0' }}</td>
                <td>{{ order.createdAt | date:'mediumDate' }}</td>
                <td class="actions-cell">
                  <a [routerLink]="['/track', order.trackingNumber]" class="btn-outline btn-sm">Track</a>
                  @if (order.status === 'BOOKED') {
                    <a routerLink="/customer/payment" class="btn-secondary btn-sm">Pay</a>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .toolbar {
      display: flex;
      gap: 12px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }

    .toolbar .ui-input {
      flex: 1 1 240px;
    }

    .status-filter {
      flex: 0 0 190px;
    }

    .route-cell {
      display: grid;
      gap: 2px;
      max-width: 260px;
    }

    .actions-cell {
      display: flex;
      gap: 8px;
    }

    @media (max-width: 640px) {
      .status-filter {
        flex: 1 1 100%;
      }
    }
  `],
})
export class CustomerOrdersComponent {
  private readonly store = inject(PlatformStoreService);

  query = signal('');
  statusFilter = signal('');

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const s = this.statusFilter();
    return this.store.orders().filter(o => {
      const matchesStatus = !s || o.status === s;
      const matchesQuery =
        !q ||
        o.trackingNumber.toLowerCase().includes(q) ||
        o.recipientName.toLowerCase().includes(q) ||
        o.deliveryAddress.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  });
}
