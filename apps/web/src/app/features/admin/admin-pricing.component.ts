import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlatformStoreService, PricingRule } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">DELIVERY PRICING ENGINE</p>
        <h1>Pricing Rules</h1>
        <p>Configure base fees, per-km rates, weight surcharges, and priority fees.</p>
      </div>
    </div>

    @if (savedMsg()) {
      <div class="ui-alert success">{{ savedMsg() }}</div>
    }

    <div class="ui-grid-3">
      @for (rule of store.pricingRules(); track rule.id) {
        <article class="ui-card rule-card">
          <div class="rule-head">
            <h2>{{ rule.name }}</h2>
            <span class="ui-badge info">{{ rule.serviceLevel }}</span>
          </div>

          <div class="rule-fields">
            <label class="ui-field">
              Base fee ({{ rule.currency }})
              <input class="ui-input" type="number" [ngModel]="rule.baseFee" (ngModelChange)="update(rule, 'baseFee', $event)">
            </label>
            <label class="ui-field">
              Rate per KM ({{ rule.currency }})
              <input class="ui-input" type="number" [ngModel]="rule.ratePerKm" (ngModelChange)="update(rule, 'ratePerKm', $event)">
            </label>
            <label class="ui-field">
              Weight surcharge / kg
              <input class="ui-input" type="number" [ngModel]="rule.weightSurchargePerKg" (ngModelChange)="update(rule, 'weightSurchargePerKg', $event)">
            </label>
            <label class="ui-field">
              Priority fee
              <input class="ui-input" type="number" [ngModel]="rule.priorityFee" (ngModelChange)="update(rule, 'priorityFee', $event)">
            </label>
          </div>

          <div class="sample-calc">
            Sample 12 km · 2 kg quote:
            <strong>
              {{ rule.currency }}
              {{ (rule.baseFee + 12 * rule.ratePerKm + 2 * rule.weightSurchargePerKg + rule.priorityFee) | number:'1.0-0' }}
            </strong>
          </div>
        </article>
      }
    </div>
  `,
  styles: [`
    .rule-card {
      display: grid;
      gap: 14px;
    }

    .rule-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .rule-head h2 {
      margin: 0;
      font-size: 17px;
      color: var(--ink);
    }

    .rule-fields {
      display: grid;
      gap: 10px;
    }

    .sample-calc {
      padding: 10px 12px;
      border-radius: 8px;
      background: var(--surface);
      font-size: 13px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  `],
})
export class AdminPricingComponent {
  readonly store = inject(PlatformStoreService);
  readonly savedMsg = signal('');

  update(
    rule: PricingRule,
    field: 'baseFee' | 'ratePerKm' | 'weightSurchargePerKg' | 'priorityFee',
    value: number,
  ) {
    this.store.updatePricingRule(rule.id, { [field]: Number(value) || 0 });
    this.savedMsg.set(`Updated ${rule.name} pricing rule.`);
  }
}
