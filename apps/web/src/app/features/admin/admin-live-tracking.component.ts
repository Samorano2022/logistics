import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';
import { RouteMapComponent } from '../../shared/route-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe, RouteMapComponent],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">REAL-TIME FLEET VISIBILITY</p>
        <h1>Live Tracking Console</h1>
        <p>Inspect active driver GPS coordinates and WebSocket broadcast freshness.</p>
      </div>
    </div>

    <div class="ui-grid-sidebar">
      <article class="ui-card">
        <div class="map-head">
          <h2>{{ selectedDriver().fullName }} · Active Telemetry</h2>
          <span class="ui-badge success">Live GPS</span>
        </div>
        <app-route-map
          originLabel="Dispatch Hub"
          destinationLabel="Active Route"
          [lat]="selectedDriver().activeLocation.lat"
          [lng]="selectedDriver().activeLocation.lng"
        />
        <div class="telemetry-bar">
          <span>
            Coords: <strong>{{ selectedDriver().activeLocation.lat | number:'1.4-4' }}, {{ selectedDriver().activeLocation.lng | number:'1.4-4' }}</strong>
          </span>
          <span class="muted small">
            Last ping: {{ selectedDriver().activeLocation.recordedAt | date:'mediumTime' }}
          </span>
          <button type="button" class="btn-secondary btn-sm" (click)="simulatePing()">
            Simulate GPS Ping
          </button>
        </div>
      </article>

      <article class="ui-card">
        <h2>Active Drivers</h2>
        <div class="driver-cards">
          @for (drv of store.drivers(); track drv.id) {
            <button
              type="button"
              class="driver-btn"
              [class.active]="selectedDriver().id === drv.id"
              (click)="selectedId.set(drv.id)"
            >
              <div>
                <strong>{{ drv.fullName }}</strong>
                <span class="muted small">{{ drv.phone }}</span>
              </div>
              <span class="ui-badge" [ngClass]="drv.availabilityStatus === 'OFFLINE' ? 'neutral' : 'info'">
                {{ drv.availabilityStatus.replace('_', ' ') }}
              </span>
            </button>
          }
        </div>
      </article>
    </div>
  `,
  styles: [`
    h2 {
      margin: 0 0 14px;
      font-size: 18px;
      color: var(--ink);
    }

    .map-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      gap: 10px;
    }

    .map-head h2 {
      margin: 0;
    }

    .telemetry-bar {
      margin-top: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 13px;
    }

    .driver-cards {
      display: grid;
      gap: 10px;
    }

    .driver-btn {
      width: 100%;
      text-align: left;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--white);
      cursor: pointer;
    }

    .driver-btn.active {
      border-color: var(--brand);
      background: var(--brand-soft);
    }

    .driver-btn span {
      display: block;
    }
  `],
})
export class AdminLiveTrackingComponent {
  readonly store = inject(PlatformStoreService);
  readonly selectedId = signal('drv-1');

  selectedDriver() {
    return (
      this.store.drivers().find(d => d.id === this.selectedId()) ??
      this.store.drivers()[0]
    );
  }

  simulatePing() {
    const drv = this.selectedDriver();
    this.store.updateDriverLocation(
      drv.id,
      +(drv.activeLocation.lat + 0.004).toFixed(4),
      +(drv.activeLocation.lng + 0.003).toFixed(4),
    );
  }
}
