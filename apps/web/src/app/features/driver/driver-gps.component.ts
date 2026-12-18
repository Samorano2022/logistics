import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';
import { RouteMapComponent } from '../../shared/route-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe, RouteMapComponent],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">ACTIVE-JOB TELEMETRY</p>
        <h1>GPS Tracking</h1>
        <p>Transmit live location coordinates to the backend during an active delivery.</p>
      </div>
      <button
        type="button"
        [class]="trackingActive() ? 'btn-danger' : 'btn-primary'"
        (click)="toggleTracking()"
      >
        {{ trackingActive() ? 'Stop GPS Broadcast' : 'Start GPS Broadcast' }}
      </button>
    </div>

    <div class="ui-alert info">
      <strong>PWA Limitation Notice (TRD §7.4):</strong> Mobile browsers may suspend background GPS when minimized. Keep this screen active during transit.
    </div>

    <div class="ui-grid-sidebar">
      <article class="ui-card">
        <app-route-map
          originLabel="Pickup"
          destinationLabel="Drop-off"
          [lat]="lat()"
          [lng]="lng()"
        />
      </article>

      <article class="ui-card telemetry-card">
        <h2>Telemetry Packet</h2>
        <div class="stats-grid">
          <div>
            <span class="muted small">Latitude</span>
            <strong>{{ lat() | number:'1.4-4' }}</strong>
          </div>
          <div>
            <span class="muted small">Longitude</span>
            <strong>{{ lng() | number:'1.4-4' }}</strong>
          </div>
          <div>
            <span class="muted small">Speed / Heading</span>
            <strong>8.5 m/s · 180°</strong>
          </div>
          <div>
            <span class="muted small">Last Transmitted</span>
            <strong>{{ lastSentAt() | date:'mediumTime' }}</strong>
          </div>
        </div>

        <button type="button" class="btn-secondary" (click)="sendSinglePing()">
          Send Manual GPS Ping
        </button>
      </article>
    </div>
  `,
  styles: [`
    .telemetry-card {
      display: grid;
      gap: 16px;
    }

    h2 {
      margin: 0;
      font-size: 18px;
      color: var(--ink);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      background: var(--surface);
      padding: 14px;
      border-radius: 10px;
    }

    .stats-grid span {
      display: block;
    }
  `],
})
export class DriverGpsComponent {
  private readonly store = inject(PlatformStoreService);
  private readonly destroyRef = inject(DestroyRef);
  private timer?: ReturnType<typeof setInterval>;

  readonly trackingActive = signal(false);
  readonly lat = signal(7.3775);
  readonly lng = signal(3.947);
  readonly lastSentAt = signal(new Date().toISOString());

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timer) clearInterval(this.timer);
    });
  }

  toggleTracking() {
    const next = !this.trackingActive();
    this.trackingActive.set(next);
    if (next) {
      this.sendSinglePing();
      this.timer = setInterval(() => this.sendSinglePing(), 5000);
    } else if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  sendSinglePing() {
    const nextLat = +(this.lat() + 0.0012).toFixed(4);
    const nextLng = +(this.lng() + 0.0009).toFixed(4);
    this.lat.set(nextLat);
    this.lng.set(nextLng);
    this.lastSentAt.set(new Date().toISOString());
    this.store.updateDriverLocation('drv-1', nextLat, nextLng);
  }
}
