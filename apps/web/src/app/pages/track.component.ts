import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, combineLatest } from 'rxjs';
import { PlatformStoreService } from '../core/platform-store.service';
import {
  Shipment,
  ShipmentsService,
  TrackingLocation,
} from '../services/shipments.service';
import { RouteMapComponent } from '../shared/route-map.component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe, DecimalPipe, RouteMapComponent],
  template: `
    <div class="track-page">
      <div class="container">
        <section class="search-panel">
          <div class="panel-header">
            <div>
              <p class="eyebrow">SHIPMENT VISIBILITY</p>
              <h1>Track your package</h1>
              <p class="muted">
                Enter your tracking number to view live status updates and shipment milestones.
              </p>
            </div>
            <button type="button" class="sample-btn" (click)="loadSample()">
              Try sample: SML-2026-000124
            </button>
          </div>

          <form class="search-form" (ngSubmit)="submitLookup()">
            <input
              name="tracking"
              [(ngModel)]="trackingInput"
              placeholder="e.g. SML-2026-000124"
              aria-label="Tracking number"
              autocomplete="off"
              required
            >
            <button type="submit" [disabled]="loading()">
              {{ loading() ? 'Looking up...' : 'Track shipment' }}
            </button>
          </form>

          @if (errorMessage()) {
            <div class="alert error" role="alert">
              <strong>Lookup notice:</strong> {{ errorMessage() }}
            </div>
          }
        </section>

        @if (shipment(); as item) {
          <section class="result-grid">
            <article class="card summary-card">
              <div class="summary-top">
                <div>
                  <span class="label">Tracking Number</span>
                  <h2>{{ item.trackingNumber }}</h2>
                </div>
                <span class="status-pill">{{ formatStatus(item.status) }}</span>
              </div>

              <div class="meta-grid">
                <div>
                  <span class="label">Origin</span>
                  <strong>{{ item.senderName }}</strong>
                  <p>{{ item.pickupAddress }} ({{ item.pickupCountryCode }})</p>
                </div>
                <div>
                  <span class="label">Destination</span>
                  <strong>{{ item.recipientName }}</strong>
                  <p>{{ item.deliveryAddress }} ({{ item.deliveryCountryCode }})</p>
                </div>
                <div>
                  <span class="label">Package &amp; Service</span>
                  <strong>{{ item.packageDescription }}</strong>
                  <p>{{ item.weightKg }} kg · {{ item.serviceLevel }}</p>
                </div>
                <div>
                  <span class="label">Estimated Delivery</span>
                  <strong>{{ item.estimatedDeliveryAt | date:'medium' }}</strong>
                  <p>Quoted: {{ item.currency }} {{ item.quotedAmount | number:'1.0-0' }}</p>
                </div>
              </div>

              <div class="map-wrap">
                <app-route-map
                  [originLabel]="item.pickupAddress"
                  [destinationLabel]="item.deliveryAddress"
                  [lat]="liveLocation()?.lat"
                  [lng]="liveLocation()?.lng"
                />
              </div>
            </article>

            <article class="card live-card">
              <div class="live-header">
                <h3>Live GPS Feed</h3>
                <span class="ws-badge" [class.connected]="wsConnected()">
                  {{ wsConnected() ? '● Connected' : '○ Standby' }}
                </span>
              </div>

              @if (liveLocation(); as loc) {
                <div class="coords">
                  <div>
                    <span class="label">Latitude</span>
                    <strong>{{ loc.lat | number:'1.4-4' }}</strong>
                  </div>
                  <div>
                    <span class="label">Longitude</span>
                    <strong>{{ loc.lng | number:'1.4-4' }}</strong>
                  </div>
                </div>
                <p class="muted small">
                  Last update: {{ loc.recordedAt | date:'medium' }}
                </p>
              } @else {
                <p class="muted small">
                  Waiting for driver GPS coordinates. Coordinates appear automatically when a driver is active.
                </p>
              }

              <div class="actions-row">
                <a class="link-btn" routerLink="/book">Book another shipment →</a>
              </div>
            </article>

            <article class="card timeline-card">
              <h3>Shipment Timeline</h3>
              @if (item.statusHistory?.length) {
                <ul class="timeline">
                  @for (event of item.statusHistory; track event.occurredAt) {
                    <li>
                      <span class="tl-dot"></span>
                      <div>
                        <strong>{{ formatStatus(event.status) }}</strong>
                        <p>{{ event.description }}</p>
                        <small>{{ event.occurredAt | date:'medium' }}</small>
                      </div>
                    </li>
                  }
                </ul>
              } @else {
                <p class="muted">Shipment created on {{ item.createdAt | date:'medium' }}.</p>
              }
            </article>
          </section>
        }
      </div>
    </div>
  `,
  styles: [`
    .track-page {
      flex: 1;
      background: #f7f9fc;
      padding: 40px 0 64px;
    }

    .container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .search-panel,
    .card {
      background: #ffffff;
      border: 1px solid #e5ebf3;
      border-radius: 16px;
      padding: 28px;
      box-shadow: 0 12px 32px #102a4308;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      flex-wrap: wrap;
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
      margin: 8px 0 6px;
      color: #102a43;
    }

    h2, h3 {
      margin: 4px 0;
      color: #102a43;
    }

    .muted {
      color: #62748a;
      line-height: 1.6;
      font-size: 14px;
      margin: 0;
    }

    .small {
      font-size: 13px;
    }

    .sample-btn {
      background: #f2f6fc;
      color: #246bfd;
      border: 1px solid #d5e2fb;
      border-radius: 8px;
      padding: 9px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .sample-btn:hover {
      background: #e7effd;
    }

    .search-form {
      display: flex;
      gap: 12px;
      margin-top: 22px;
    }

    .search-form input {
      min-width: 0;
      flex: 1;
      padding: 14px 16px;
      border: 1px solid #dce4ee;
      border-radius: 10px;
      font-size: 15px;
    }

    .search-form button {
      background: #246bfd;
      color: #ffffff;
      border: 0;
      border-radius: 10px;
      padding: 0 22px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }

    .search-form button:disabled {
      opacity: 0.65;
      cursor: wait;
    }

    .alert.error {
      margin-top: 16px;
      padding: 12px 16px;
      border-radius: 10px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      font-size: 14px;
    }

    .result-grid {
      margin-top: 24px;
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 20px;
    }

    .summary-card {
      grid-column: 1 / -1;
    }

    .map-wrap {
      margin-top: 20px;
    }

    .summary-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eef2f7;
      flex-wrap: wrap;
    }

    .status-pill {
      background: #e8f1ff;
      color: #1956db;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.4px;
    }

    .label {
      display: block;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #7a899c;
      font-weight: 700;
      margin-bottom: 4px;
    }

    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      padding-top: 20px;
    }

    .meta-grid p {
      margin: 4px 0 0;
      color: #62748a;
      font-size: 13px;
      line-height: 1.5;
    }

    .live-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
    }

    .ws-badge {
      font-size: 12px;
      font-weight: 700;
      color: #7a899c;
    }

    .ws-badge.connected {
      color: #16a36a;
    }

    .coords {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      background: #f7f9fc;
      padding: 14px;
      border-radius: 10px;
      margin-bottom: 12px;
    }

    .actions-row {
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid #eef2f7;
    }

    .link-btn {
      color: #246bfd;
      font-weight: 700;
      font-size: 14px;
      text-decoration: none;
    }

    .timeline {
      list-style: none;
      margin: 16px 0 0;
      padding: 0;
      display: grid;
      gap: 16px;
    }

    .timeline li {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .tl-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #246bfd;
      margin-top: 5px;
      flex-shrink: 0;
    }

    .timeline p {
      margin: 3px 0;
      color: #52657c;
      font-size: 13px;
    }

    .timeline small {
      color: #8a98a9;
      font-size: 12px;
    }

    @media (max-width: 860px) {
      .result-grid,
      .meta-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 560px) {
      .search-form {
        flex-direction: column;
      }

      .search-form button {
        padding: 14px;
      }
    }
  `],
})
export class TrackComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly shipmentsService = inject(ShipmentsService);
  private readonly store = inject(PlatformStoreService);
  private readonly destroyRef = inject(DestroyRef);

  private wsSub?: Subscription;
  private lookupSub?: Subscription;

  trackingInput = '';
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly shipment = signal<Shipment | null>(null);
  readonly liveLocation = signal<TrackingLocation | null>(null);
  readonly wsConnected = signal(false);

  ngOnInit() {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, queryParams]) => {
        const paramNumber = params.get('trackingNumber');
        const queryNumber = queryParams.get('number');
        const resolved = (paramNumber || queryNumber || '').trim().toUpperCase();

        if (resolved) {
          this.trackingInput = resolved;
          if (!paramNumber && queryNumber) {
            // Normalize /track?number=XYZ to clean /track/XYZ URL without full reload
            this.router.navigate(['/track', resolved], { replaceUrl: true });
            return;
          }
          this.fetchShipment(resolved);
        } else {
          this.shipment.set(null);
          this.liveLocation.set(null);
          this.errorMessage.set('');
          this.wsSub?.unsubscribe();
        }
      });

    this.destroyRef.onDestroy(() => {
      this.lookupSub?.unsubscribe();
      this.wsSub?.unsubscribe();
    });
  }

  submitLookup() {
    const cleaned = this.trackingInput.trim().toUpperCase();
    if (!cleaned) {
      this.errorMessage.set('Please enter a tracking number.');
      return;
    }
    this.router.navigate(['/track', cleaned]);
  }

  loadSample() {
    this.router.navigate(['/track', 'SML-2026-000124']);
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ');
  }

  private fetchShipment(trackingNumber: string) {
    this.loading.set(true);
    this.errorMessage.set('');
    this.lookupSub?.unsubscribe();
    this.wsSub?.unsubscribe();
    this.wsConnected.set(false);

    this.lookupSub = this.shipmentsService
      .trackByNumber(trackingNumber)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.loading.set(false);
          this.shipment.set(data);
          this.liveLocation.set(data.lastLocation ?? null);
          this.subscribeToLiveUpdates(data.trackingNumber);
        },
        error: err => {
          this.loading.set(false);
          const localMatch = this.store
            .orders()
            .find(o => o.trackingNumber.toUpperCase() === trackingNumber);
          if (localMatch && err?.status !== 404) {
            this.shipment.set(localMatch);
            this.liveLocation.set(localMatch.lastLocation ?? null);
            return;
          }
          this.shipment.set(null);
          this.liveLocation.set(null);
          if (err?.status === 404) {
            this.errorMessage.set(
              `No shipment found with tracking number "${trackingNumber}". Try SML-2026-000124 or create a new booking.`,
            );
          } else {
            this.errorMessage.set(
              'Unable to reach the tracking API right now. Make sure the NestJS API is running on port 3000.',
            );
          }
        },
      });
  }

  private subscribeToLiveUpdates(trackingNumber: string) {
    this.wsSub?.unsubscribe();
    this.wsSub = this.shipmentsService
      .watchTrackingLocation(trackingNumber, connected => this.wsConnected.set(connected))
      .subscribe({
        next: location => this.liveLocation.set(location),
      });
  }
}
