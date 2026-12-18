import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';

@Component({
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">ANALYTICS &amp; PERFORMANCE</p>
        <h1>Reports</h1>
        <p>Operational delivery completion rate, service mix, and revenue metrics.</p>
      </div>
    </div>

    <div class="ui-kpi-grid">
      <div class="ui-kpi">
        <span class="ui-kpi-label">Completion Rate</span>
        <strong class="ui-kpi-value">{{ completionRate() }}%</strong>
        <span class="ui-kpi-hint">Delivered vs total orders</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Average Order Value</span>
        <strong class="ui-kpi-value">NGN {{ avgFee() | number:'1.0-0' }}</strong>
        <span class="ui-kpi-hint">Across all service tiers</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">Driver Utilization</span>
        <strong class="ui-kpi-value">67%</strong>
        <span class="ui-kpi-hint">Active shift coverage</span>
      </div>
      <div class="ui-kpi">
        <span class="ui-kpi-label">POD Verified</span>
        <strong class="ui-kpi-value">{{ store.proofs().length + 1 }}</strong>
        <span class="ui-kpi-hint">OTP &amp; signature records</span>
      </div>
    </div>

    <div class="ui-card">
      <h2>Service Level Distribution</h2>
      <div class="bars">
        @for (row of serviceBreakdown(); track row.level) {
          <div class="bar-row">
            <div class="bar-label">
              <strong>{{ row.level }}</strong>
              <span>{{ row.count }} orders ({{ row.pct }}%)</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" [style.width.%]="row.pct"></div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    h2 {
      margin: 0 0 18px;
      font-size: 18px;
      color: var(--ink);
    }

    .bars {
      display: grid;
      gap: 14px;
    }

    .bar-label {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      margin-bottom: 6px;
    }

    .bar-track {
      height: 10px;
      background: var(--surface);
      border-radius: 999px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background: var(--brand);
      border-radius: 999px;
    }
  `],
})
export class AdminReportsComponent {
  readonly store = inject(PlatformStoreService);

  readonly completionRate = computed(() => {
    const orders = this.store.orders();
    if (!orders.length) return 0;
    const delivered = orders.filter(o => o.status === 'DELIVERED').length;
    return Math.round((delivered / orders.length) * 100);
  });

  readonly avgFee = computed(() => {
    const orders = this.store.orders();
    if (!orders.length) return 0;
    return Math.round(orders.reduce((sum, o) => sum + o.quotedAmount, 0) / orders.length);
  });

  readonly serviceBreakdown = computed(() => {
    const orders = this.store.orders();
    const total = orders.length || 1;
    const levels = ['STANDARD', 'EXPRESS', 'SAME_DAY', 'INTERNATIONAL'];
    return levels.map(level => {
      const count = orders.filter(o => o.serviceLevel === level).length;
      return { level, count, pct: Math.round((count / total) * 100) };
    });
  });
}
