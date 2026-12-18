import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">PROOF OF DELIVERY (POD)</p>
        <h1>Delivery Confirmation</h1>
        <p>Capture recipient name, OTP verification, photo, and delivery notes.</p>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <form class="ui-card pod-form" [formGroup]="form" (ngSubmit)="submitPod()">
        <div class="ui-form-grid">
          <label class="ui-field">
            Tracking Number
            <select class="ui-select" formControlName="trackingNumber">
              @for (job of store.driverAssignments(); track job.id) {
                <option [value]="job.trackingNumber">{{ job.trackingNumber }} ({{ job.recipientName }})</option>
              }
            </select>
          </label>
          <label class="ui-field">
            Recipient Name
            <input class="ui-input" formControlName="recipientName" placeholder="Adaeze Okafor">
          </label>
          <label class="ui-field full">
            Delivery Notes
            <textarea class="ui-textarea" formControlName="deliveryNotes" placeholder="Left safely with recipient at front desk."></textarea>
          </label>
          <label class="check-item">
            <input type="checkbox" formControlName="otpVerified">
            <span>Recipient OTP Verified</span>
          </label>
          <label class="check-item">
            <input type="checkbox" formControlName="signatureProvided">
            <span>Signature Captured</span>
          </label>
          <label class="check-item full">
            <input type="checkbox" formControlName="photoAttached">
            <span>Delivery Photograph Attached</span>
          </label>
        </div>

        @if (submittedMsg()) {
          <div class="ui-alert success">{{ submittedMsg() }}</div>
        }

        <button type="submit" class="btn-primary">Submit Proof of Delivery</button>
      </form>

      <article class="ui-card">
        <h2>Submitted Proofs</h2>
        @if (store.proofs().length) {
          <div class="proof-list">
            @for (pod of store.proofs(); track pod.deliveredAt) {
              <div class="proof-item">
                <strong>{{ pod.trackingNumber }} → {{ pod.recipientName }}</strong>
                <span class="muted small">
                  OTP: {{ pod.otpVerified ? 'Yes' : 'No' }} · Photo: {{ pod.photoAttached ? 'Yes' : 'No' }} · {{ pod.deliveredAt | date:'short' }}
                </span>
              </div>
            }
          </div>
        } @else {
          <p class="muted small">No proofs submitted in this session yet.</p>
        }
      </article>
    </div>
  `,
  styles: [`
    .pod-form {
      display: grid;
      gap: 18px;
    }

    .check-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
    }

    h2 {
      margin: 0 0 12px;
      font-size: 18px;
      color: var(--ink);
    }

    .proof-list {
      display: grid;
      gap: 10px;
    }

    .proof-item {
      padding: 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
      display: grid;
      gap: 4px;
    }
  `],
})
export class DriverConfirmDeliveryComponent {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(PlatformStoreService);
  readonly submittedMsg = signal('');

  readonly form = this.fb.nonNullable.group({
    trackingNumber: [this.store.driverAssignments()[0]?.trackingNumber ?? 'SML-2026-000124', Validators.required],
    recipientName: ['', Validators.required],
    otpVerified: [true],
    signatureProvided: [true],
    photoAttached: [true],
    deliveryNotes: [''],
  });

  submitPod() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.store.submitProofOfDelivery(raw);
    this.submittedMsg.set(`Proof of delivery recorded for ${raw.trackingNumber}.`);
    this.form.patchValue({ recipientName: '', deliveryNotes: '' });
  }
}
