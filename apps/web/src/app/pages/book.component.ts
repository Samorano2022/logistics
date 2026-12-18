import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, merge } from 'rxjs';
import { PlatformStoreService } from '../core/platform-store.service';
import {
  QuoteResponse,
  ServiceLevel,
  Shipment,
  ShipmentsService,
} from '../services/shipments.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, DecimalPipe],
  template: `
    <div class="book-page">
      <div class="container">
        <div class="header-block">
          <p class="eyebrow">SHIPMENT BOOKING</p>
          <h1>Create a shipment</h1>
          <p class="muted">
            Calculate an instant quote and generate a trackable Sammy Logistics shipment number.
          </p>
        </div>

        @if (createdShipment(); as created) {
          <section class="card success-card">
            <p class="eyebrow">BOOKING CONFIRMED</p>
            <h2>Shipment {{ created.trackingNumber }} created</h2>
            <p class="muted">
              From <strong>{{ created.pickupAddress }}</strong> to
              <strong>{{ created.deliveryAddress }}</strong> ·
              Quoted total: <strong>{{ created.currency }} {{ created.quotedAmount | number:'1.0-0' }}</strong>
            </p>
            <div class="success-actions">
              <a class="primary" [routerLink]="['/track', created.trackingNumber]">
                Track this shipment →
              </a>
              <button type="button" class="secondary-btn" (click)="resetForm()">
                Book another shipment
              </button>
            </div>
          </section>
        } @else {
          <div class="grid">
            <form class="card form-card" [formGroup]="form" (ngSubmit)="submitBooking()">
              <h2>Sender &amp; Pickup</h2>
              <div class="fields">
                <label>
                  Sender name
                  <input formControlName="senderName" placeholder="e.g. Samuel Adeyemi">
                </label>
                <label>
                  Sender phone
                  <input formControlName="senderPhone" placeholder="+2348000000100">
                </label>
                <label class="full">
                  Sender email (optional)
                  <input type="email" formControlName="senderEmail" placeholder="samuel@example.com">
                </label>
                <label class="span-2">
                  Pickup address
                  <input formControlName="pickupAddress" placeholder="14 Admiralty Way, Lekki Phase 1, Lagos">
                </label>
                <label>
                  Country code
                  <input formControlName="pickupCountryCode" maxlength="2" placeholder="NG">
                </label>
              </div>

              <h2>Recipient &amp; Delivery</h2>
              <div class="fields">
                <label>
                  Recipient name
                  <input formControlName="recipientName" placeholder="e.g. Adaeze Okafor">
                </label>
                <label>
                  Recipient phone
                  <input formControlName="recipientPhone" placeholder="+2348000000200">
                </label>
                <label class="span-2">
                  Delivery address
                  <input formControlName="deliveryAddress" placeholder="28 Ring Road, Ibadan">
                </label>
                <label>
                  Country code
                  <input formControlName="deliveryCountryCode" maxlength="2" placeholder="NG">
                </label>
              </div>

              <h2>Package Details</h2>
              <div class="fields">
                <label class="span-2">
                  Package description
                  <input formControlName="packageDescription" placeholder="Documents, Electronics, Apparel">
                </label>
                <label>
                  Weight (kg)
                  <input type="number" step="0.1" min="0.1" formControlName="weightKg">
                </label>
                <label class="full">
                  Service level
                  <select formControlName="serviceLevel">
                    <option value="STANDARD">Standard (2–4 business days)</option>
                    <option value="EXPRESS">Express (1–2 business days)</option>
                    <option value="SAME_DAY">Same Day (4–8 hours)</option>
                    <option value="INTERNATIONAL">International (4–7 business days)</option>
                  </select>
                </label>
              </div>

              @if (errorMessage()) {
                <div class="alert error" role="alert">{{ errorMessage() }}</div>
              }

              <div class="form-actions">
                <button type="button" class="secondary-btn" (click)="refreshQuote()" [disabled]="quoting()">
                  {{ quoting() ? 'Calculating...' : 'Calculate quote' }}
                </button>
                <button type="submit" class="primary" [disabled]="submitting()">
                  {{ submitting() ? 'Creating shipment...' : 'Confirm & book shipment' }}
                </button>
              </div>
            </form>

            <aside class="card quote-card">
              <p class="eyebrow">ESTIMATED QUOTE</p>
              <h3>Delivery Breakdown</h3>

              @if (quote(); as q) {
                <dl class="quote-list">
                  <div>
                    <dt>Base fee</dt>
                    <dd>{{ q.currency }} {{ q.baseFee | number:'1.0-0' }}</dd>
                  </div>
                  <div>
                    <dt>Weight charge</dt>
                    <dd>{{ q.currency }} {{ q.weightFee | number:'1.0-0' }}</dd>
                  </div>
                  <div>
                    <dt>Service surcharge</dt>
                    <dd>{{ q.currency }} {{ q.serviceSurcharge | number:'1.0-0' }}</dd>
                  </div>
                  <div class="total">
                    <dt>Total estimate</dt>
                    <dd>{{ q.currency }} {{ q.total | number:'1.0-0' }}</dd>
                  </div>
                </dl>
                <p class="muted small">Estimated transit: {{ q.estimatedWindow }}</p>
              } @else {
                <p class="muted small">
                  Click "Calculate quote" to preview your delivery rate from the backend pricing service.
                </p>
              }
            </aside>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .book-page {
      flex: 1;
      background: #f7f9fc;
      padding: 40px 0 64px;
    }

    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .header-block {
      margin-bottom: 24px;
    }

    .eyebrow {
      font-size: 11px;
      letter-spacing: 2px;
      color: #246bfd;
      font-weight: 800;
      margin: 0;
    }

    h1 {
      font-size: 32px;
      letter-spacing: -0.02em;
      color: #102a43;
      margin: 8px 0 6px;
    }

    h2 {
      font-size: 18px;
      color: #102a43;
      margin: 22px 0 12px;
    }

    h2:first-child {
      margin-top: 0;
    }

    h3 {
      margin: 8px 0 14px;
      color: #102a43;
    }

    .muted {
      color: #62748a;
      font-size: 14px;
      line-height: 1.6;
      margin: 0;
    }

    .small {
      font-size: 13px;
    }

    .grid {
      display: grid;
      grid-template-columns: 1.5fr 0.85fr;
      gap: 24px;
      align-items: start;
    }

    .card {
      background: #ffffff;
      border: 1px solid #e5ebf3;
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 12px 32px #102a4308;
    }

    .fields {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }

    .span-2 {
      grid-column: span 2;
    }

    .full {
      grid-column: 1 / -1;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      color: #102a43;
    }

    input,
    select {
      padding: 11px 13px;
      border: 1px solid #dce4ee;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 400;
      color: #102a43;
      background: #ffffff;
    }

    input.ng-invalid.ng-touched {
      border-color: #ef4444;
    }

    .form-actions,
    .success-actions {
      display: flex;
      gap: 12px;
      margin-top: 24px;
      flex-wrap: wrap;
    }

    .primary {
      background: #246bfd;
      color: #ffffff;
      border: 0;
      border-radius: 9px;
      padding: 13px 20px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
    }

    .primary:hover {
      background: #1956db;
    }

    .secondary-btn {
      background: #f2f6fc;
      color: #102a43;
      border: 1px solid #dce4ee;
      border-radius: 9px;
      padding: 13px 18px;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
    }

    .quote-list {
      margin: 0 0 14px;
      display: grid;
      gap: 12px;
    }

    .quote-list div {
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      color: #52657c;
    }

    .quote-list dd {
      margin: 0;
      font-weight: 600;
      color: #102a43;
    }

    .quote-list .total {
      padding-top: 12px;
      border-top: 1px solid #e8edf4;
      font-size: 16px;
      font-weight: 800;
      color: #102a43;
    }

    .alert.error {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: 8px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      font-size: 13px;
    }

    @media (max-width: 900px) {
      .grid,
      .fields {
        grid-template-columns: 1fr;
      }

      .span-2 {
        grid-column: span 1;
      }
    }
  `],
})
export class BookComponent {
  private readonly fb = inject(FormBuilder);
  private readonly shipmentsService = inject(ShipmentsService);
  private readonly store = inject(PlatformStoreService);
  private readonly destroyRef = inject(DestroyRef);

  readonly quote = signal<QuoteResponse | null>(null);
  readonly quoting = signal(false);
  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly createdShipment = signal<Shipment | null>(null);

  readonly form = this.fb.nonNullable.group({
    senderName: ['', Validators.required],
    senderPhone: ['', Validators.required],
    senderEmail: ['', Validators.email],
    pickupAddress: ['', Validators.required],
    pickupCountryCode: ['NG', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    recipientName: ['', Validators.required],
    recipientPhone: ['', Validators.required],
    deliveryAddress: ['', Validators.required],
    deliveryCountryCode: ['NG', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    packageDescription: ['', Validators.required],
    weightKg: [1.5, [Validators.required, Validators.min(0.01)]],
    serviceLevel: ['EXPRESS' as ServiceLevel, Validators.required],
  });

  constructor() {
    this.refreshQuote();
    merge(
      this.form.controls.pickupCountryCode.valueChanges,
      this.form.controls.deliveryCountryCode.valueChanges,
      this.form.controls.weightKg.valueChanges,
      this.form.controls.serviceLevel.valueChanges,
    )
      .pipe(debounceTime(250), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshQuote());
  }

  refreshQuote() {
    const val = this.form.getRawValue();
    if (!val.pickupCountryCode || !val.deliveryCountryCode || !val.weightKg || val.weightKg < 0.01) {
      return;
    }
    this.quoting.set(true);
    this.shipmentsService
      .calculateQuote({
        pickupCountryCode: val.pickupCountryCode.toUpperCase(),
        deliveryCountryCode: val.deliveryCountryCode.toUpperCase(),
        weightKg: Number(val.weightKg),
        serviceLevel: val.serviceLevel,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: res => {
          this.quoting.set(false);
          this.quote.set(res);
        },
        error: () => {
          this.quoting.set(false);
        },
      });
  }

  submitBooking() {
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Please complete all required shipment fields.');
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);

    this.shipmentsService
      .createShipment({
        senderName: raw.senderName.trim(),
        senderPhone: raw.senderPhone.trim(),
        ...(raw.senderEmail.trim() ? { senderEmail: raw.senderEmail.trim() } : {}),
        pickupAddress: raw.pickupAddress.trim(),
        pickupCountryCode: raw.pickupCountryCode.trim().toUpperCase(),
        recipientName: raw.recipientName.trim(),
        recipientPhone: raw.recipientPhone.trim(),
        deliveryAddress: raw.deliveryAddress.trim(),
        deliveryCountryCode: raw.deliveryCountryCode.trim().toUpperCase(),
        packageDescription: raw.packageDescription.trim(),
        weightKg: Number(raw.weightKg),
        serviceLevel: raw.serviceLevel,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: created => {
          this.submitting.set(false);
          this.store.addOrder(created);
          this.createdShipment.set(created);
        },
        error: err => {
          this.submitting.set(false);
          this.errorMessage.set(
            err?.error?.message?.toString() ||
              'Unable to create shipment. Ensure the NestJS API is running on port 3000.',
          );
        },
      });
  }

  resetForm() {
    this.createdShipment.set(null);
    this.form.reset({
      senderName: '',
      senderPhone: '',
      senderEmail: '',
      pickupAddress: '',
      pickupCountryCode: 'NG',
      recipientName: '',
      recipientPhone: '',
      deliveryAddress: '',
      deliveryCountryCode: 'NG',
      packageDescription: '',
      weightKg: 1.5,
      serviceLevel: 'EXPRESS',
    });
    this.refreshQuote();
  }
}
