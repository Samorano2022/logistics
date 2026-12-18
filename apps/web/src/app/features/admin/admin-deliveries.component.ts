import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">DISPATCH &amp; STATUS CONTROL</p>
        <h1>Delivery Management</h1>
        <p>Assign verified drivers to orders and transition delivery statuses.</p>
      </div>
    </div>

    @if (notice()) {
      <div class="ui-alert success">{{ notice() }}</div>
    }

    <div class="ui-card">
      <div class="ui-table-wrap">
        <table class="ui-table">
          <thead>
            <tr>
              <th>Tracking #</th>
              <th>Sender → Recipient</th>
              <th>Weight / Service</th>
              <th>Fee</th>
              <th>Status</th>
              <th>Assign Driver</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            @for (order of store.orders(); track order.trackingNumber) {
              <tr>
                <td><strong>{{ order.trackingNumber }}</strong></td>
                <td>
                  <div>{{ order.senderName }} → {{ order.recipientName }}</div>
                  <small class="muted">{{ order.deliveryAddress }}</small>
                </td>
                <td>{{ order.weightKg }} kg · {{ order.serviceLevel }}</td>
                <td>{{ order.currency }} {{ order.quotedAmount | number:'1.0-0' }}</td>
                <td>
                  <span class="ui-badge info">{{ order.status.replace('_', ' ') }}</span>
                </td>
                <td>
                  <select
                    class="ui-select compact-select"
                    [ngModel]="selectedDrivers[order.trackingNumber] || ''"
                    (ngModelChange)="assignDriver(order.trackingNumber, $event)"
                  >
                    <option value="">Select driver...</option>
                    @for (drv of store.drivers(); track drv.id) {
                      <option [value]="drv.id">{{ drv.fullName }} ({{ drv.availabilityStatus }})</option>
                    }
                  </select>
                </td>
                <td>
                  <select
                    class="ui-select compact-select"
                    [ngModel]="order.status"
                    (ngModelChange)="changeStatus(order.trackingNumber, $event)"
                  >
                    <option value="BOOKED">BOOKED</option>
                    <option value="PAID">PAID</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="PICKED_UP">PICKED_UP</option>
                    <option value="IN_TRANSIT">IN_TRANSIT</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .compact-select {
      padding: 7px 10px;
      font-size: 12px;
      min-width: 145px;
    }
  `],
})
export class AdminDeliveriesComponent {
  readonly store = inject(PlatformStoreService);
  readonly notice = signal('');
  readonly selectedDrivers: Record<string, string> = {};

  assignDriver(trackingNumber: string, driverId: string) {
    if (!driverId) return;
    this.selectedDrivers[trackingNumber] = driverId;
    this.store.assignDriverToOrder(trackingNumber, driverId);
    this.notice.set(`Assigned driver to ${trackingNumber}.`);
  }

  changeStatus(trackingNumber: string, status: string) {
    this.store.updateOrderStatus(trackingNumber, status);
    this.notice.set(`Updated ${trackingNumber} status to ${status}.`);
  }
}
