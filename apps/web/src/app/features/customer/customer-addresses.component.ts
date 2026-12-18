import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">ADDRESS SELECTION</p>
        <h1>Saved Addresses</h1>
        <p>Store frequent pickup and drop-off locations for faster booking.</p>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <div class="address-list">
        @for (addr of store.addresses(); track addr.id) {
          <article class="ui-card address-card">
            <div class="addr-top">
              <strong>{{ addr.label }}</strong>
              @if (addr.isDefault) {
                <span class="ui-badge info">Default</span>
              }
            </div>
            <p class="muted">{{ addr.address }} ({{ addr.countryCode }})</p>
            <p class="small">{{ addr.contactName }} · {{ addr.contactPhone }}</p>
            <button type="button" class="btn-danger btn-sm" (click)="store.removeAddress(addr.id)">
              Remove
            </button>
          </article>
        }
      </div>

      <form class="ui-card addr-form" [formGroup]="form" (ngSubmit)="saveAddress()">
        <h2>Add New Address</h2>
        <div class="ui-form-grid">
          <label class="ui-field full">
            Label
            <input class="ui-input" formControlName="label" placeholder="e.g. Ikeja Warehouse">
          </label>
          <label class="ui-field full">
            Street address (Google Places ready)
            <input class="ui-input" formControlName="address" placeholder="45 Allen Avenue, Ikeja, Lagos">
          </label>
          <label class="ui-field">
            Country code
            <input class="ui-input" formControlName="countryCode" maxlength="2" placeholder="NG">
          </label>
          <label class="ui-field">
            Contact name
            <input class="ui-input" formControlName="contactName" placeholder="Adaeze Okafor">
          </label>
          <label class="ui-field full">
            Contact phone
            <input class="ui-input" formControlName="contactPhone" placeholder="+2348000000200">
          </label>
          <label class="checkbox-row full">
            <input type="checkbox" formControlName="isDefault">
            <span>Set as default pickup address</span>
          </label>
        </div>

        @if (savedNotice()) {
          <div class="ui-alert success">{{ savedNotice() }}</div>
        }

        <button type="submit" class="btn-primary">Save address</button>
      </form>
    </div>
  `,
  styles: [`
    .address-list {
      display: grid;
      gap: 14px;
    }

    .address-card p {
      margin: 6px 0;
    }

    .addr-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .addr-form h2 {
      margin: 0 0 16px;
      font-size: 18px;
      color: var(--ink);
    }

    .addr-form .btn-primary {
      margin-top: 16px;
      width: 100%;
    }

    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
    }
  `],
})
export class CustomerAddressesComponent {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(PlatformStoreService);
  readonly savedNotice = signal('');

  readonly form = this.fb.nonNullable.group({
    label: ['', Validators.required],
    address: ['', Validators.required],
    countryCode: ['NG', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    contactName: ['', Validators.required],
    contactPhone: ['', Validators.required],
    isDefault: [false],
  });

  saveAddress() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.store.addAddress({
      ...raw,
      countryCode: raw.countryCode.toUpperCase(),
    });
    this.savedNotice.set(`Saved "${raw.label}" to your address book.`);
    this.form.reset({ label: '', address: '', countryCode: 'NG', contactName: '', contactPhone: '', isDefault: false });
  }
}
