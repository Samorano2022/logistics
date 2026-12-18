import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">CUSTOMER ACCOUNTS</p>
        <h1>Customer Management</h1>
        <p>View individual and business shipper accounts and order activity.</p>
      </div>
    </div>

    <div class="ui-card">
      <div class="ui-table-wrap">
        <table class="ui-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Account Type</th>
              <th>Total Orders</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (cust of store.customers(); track cust.id) {
              <tr>
                <td><strong>{{ cust.fullName }}</strong></td>
                <td>{{ cust.email }}</td>
                <td>{{ cust.phone }}</td>
                <td><span class="ui-badge neutral">{{ cust.accountType }}</span></td>
                <td>{{ cust.totalOrders }}</td>
                <td><span class="ui-badge success">{{ cust.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminCustomersComponent {
  readonly store = inject(PlatformStoreService);
}
