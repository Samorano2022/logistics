import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { PlatformStoreService } from '../../core/platform-store.service';
import { RouteMapComponent } from '../../shared/route-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, RouteMapComponent],
  template: `
    <div class="ui-page-header">
      <div>
        <p class="eyebrow">ROUTE GUIDANCE</p>
        <h1>Navigation</h1>
        <p>Turn-by-turn route preview and handoff to Google Maps.</p>
      </div>
    </div>

    <div class="ui-card nav-card">
      @if (activeJob(); as job) {
        <app-route-map
          [originLabel]="job.pickupAddress"
          [destinationLabel]="job.deliveryAddress"
          [lat]="7.3775"
          [lng]="3.947"
        />

        <div class="nav-meta">
          <div>
            <strong>{{ job.trackingNumber }} · {{ job.recipientName }}</strong>
            <p class="muted small">Destination: {{ job.deliveryAddress }}</p>
          </div>
          <a
            class="btn-primary"
            [href]="googleMapsUrl(job.deliveryAddress)"
            target="_blank"
            rel="noopener noreferrer"
          >
            Launch Google Maps →
          </a>
        </div>
      }
    </div>
  `,
  styles: [`
    .nav-card {
      display: grid;
      gap: 16px;
    }

    .nav-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }

    .nav-meta p {
      margin: 4px 0 0;
    }
  `],
})
export class DriverNavigationComponent {
  private readonly store = inject(PlatformStoreService);
  readonly activeJob = computed(() => this.store.driverAssignments()[0] ?? null);

  googleMapsUrl(address: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }
}
