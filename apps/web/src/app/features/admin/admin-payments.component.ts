import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">RECONCILIATION &amp; REFUNDS</p>
        <h1>Payment Management</h1>
        <p>Audit Paystack and Flutterwave transactions and process eligible refunds.</p>
      </div>
    </div>

    <div class="ui-card">
      <div class="ui-table-wrap">
        <table class="ui-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Tracking #</th>
              <th>Customer</th>
              <th>Provider</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Paid At</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (pay of store.payments(); track pay.id) {
              <tr>
                <td><strong>{{ pay.providerReference }}</strong></td>
                <td>{{ pay.trackingNumber }}</td>
                <td>{{ pay.customerName }}</td>
                <td>{{ pay.provider }}</td>
                <td>{{ pay.currency }} {{ pay.amount | number:'1.0-0' }}</td>
                <td>
                  <span class="ui-badge" [ngClass]="pay.status === 'SUCCESS' ? 'success' : 'warning'">
                    {{ pay.status }}
                  </span>
                </td>
                <td>{{ pay.paidAt | date:'short' }}</td>
                <td>
                  @if (pay.status === 'SUCCESS') {
                    <button type="button" class="btn-danger btn-sm" (click)="store.refundPayment(pay.id)">
                      Refund
                    </button>
                  } @else {
                    <span class="muted small">Processed</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminPaymentsComponent {
  readonly store = inject(PlatformStoreService);
}
