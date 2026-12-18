import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">PAYMENTS</p>
        <h1>Checkout &amp; Payment History</h1>
        <p>Pay for booked deliveries using Paystack or Flutterwave and inspect receipts.</p>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <article class="ui-card">
        <h2>Complete Pending Payment</h2>
        @if (pendingOrders().length) {
          <div class="checkout-form">
            <label class="ui-field">
              Select booked shipment
              <select class="ui-select" [(ngModel)]="selectedTracking">
                @for (ord of pendingOrders(); track ord.trackingNumber) {
                  <option [value]="ord.trackingNumber">
                    {{ ord.trackingNumber }} — {{ ord.currency }} {{ ord.quotedAmount | number:'1.0-0' }} ({{ ord.deliveryAddress }})
                  </option>
                }
              </select>
            </label>

            <div class="provider-grid">
              <button
                type="button"
                class="provider-card"
                [class.selected]="provider() === 'PAYSTACK'"
                (click)="provider.set('PAYSTACK')"
              >
                <strong>Paystack</strong>
                <span>Cards, Bank Transfer, USSD</span>
              </button>
              <button
                type="button"
                class="provider-card"
                [class.selected]="provider() === 'FLUTTERWAVE'"
                (click)="provider.set('FLUTTERWAVE')"
              >
                <strong>Flutterwave</strong>
                <span>Cards, Mobile Money, Bank</span>
              </button>
            </div>

            @if (checkoutMessage()) {
              <div class="ui-alert success">{{ checkoutMessage() }}</div>
            }

            <button type="button" class="btn-primary" (click)="payNow()">
              Pay with {{ provider() === 'PAYSTACK' ? 'Paystack' : 'Flutterwave' }}
            </button>
          </div>
        } @else {
          <p class="muted">All current shipments are paid. Book a new delivery to make a payment.</p>
        }
      </article>

      <article class="ui-card">
        <h2>Payment Receipts</h2>
        <div class="receipt-list">
          @for (pay of store.payments(); track pay.id) {
            <div class="receipt-item">
              <div>
                <strong>{{ pay.trackingNumber }} · {{ pay.provider }}</strong>
                <span class="muted small">{{ pay.providerReference }} · {{ pay.paidAt | date:'short' }}</span>
              </div>
              <div class="receipt-right">
                <strong>{{ pay.currency }} {{ pay.amount | number:'1.0-0' }}</strong>
                <span class="ui-badge" [ngClass]="pay.status === 'SUCCESS' ? 'success' : 'warning'">
                  {{ pay.status }}
                </span>
              </div>
            </div>
          }
        </div>
      </article>
    </div>
  `,
  styles: [`
    h2 {
      margin: 0 0 16px;
      font-size: 18px;
      color: var(--ink);
    }

    .checkout-form {
      display: grid;
      gap: 16px;
    }

    .provider-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    .provider-card {
      text-align: left;
      padding: 16px;
      border-radius: 12px;
      border: 1px solid var(--border-strong);
      background: var(--white);
      cursor: pointer;
      display: grid;
      gap: 4px;
    }

    .provider-card.selected {
      border-color: var(--brand);
      background: var(--brand-soft);
    }

    .provider-card span {
      font-size: 12px;
      color: var(--muted);
    }

    .receipt-list {
      display: grid;
      gap: 12px;
    }

    .receipt-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
    }

    .receipt-item span {
      display: block;
    }

    .receipt-right {
      text-align: right;
      display: grid;
      gap: 4px;
      justify-items: end;
    }

    @media (max-width: 640px) {
      .provider-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class CustomerPaymentComponent {
  readonly store = inject(PlatformStoreService);

  readonly provider = signal<'PAYSTACK' | 'FLUTTERWAVE'>('PAYSTACK');
  readonly checkoutMessage = signal('');
  readonly pendingOrders = computed(() =>
    this.store.orders().filter(o => o.status === 'BOOKED'),
  );
  selectedTracking = this.pendingOrders()[0]?.trackingNumber ?? '';

  payNow() {
    const target =
      this.pendingOrders().find(o => o.trackingNumber === this.selectedTracking) ??
      this.pendingOrders()[0];
    if (!target) return;

    const prefix = this.provider() === 'PAYSTACK' ? 'PSK' : 'FLW';
    const ref = `${prefix}_${Date.now().toString().slice(-8)}`;
    this.store.recordPayment({
      trackingNumber: target.trackingNumber,
      customerName: target.senderName,
      provider: this.provider(),
      providerReference: ref,
      amount: target.quotedAmount,
      currency: target.currency,
      status: 'SUCCESS',
    });
    this.store.updateOrderStatus(
      target.trackingNumber,
      'PAID',
      `Payment verified via ${this.provider()} (${ref}).`,
    );
    this.checkoutMessage.set(`Payment confirmed (${ref}). Shipment is now eligible for dispatch.`);
  }
}
