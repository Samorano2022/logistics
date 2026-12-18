import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-route-map',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  template: `
    <div class="map-frame" [class.compact]="compact">
      <div class="map-grid"></div>

      <svg class="route-svg" viewBox="0 0 400 180" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M 48 132 C 125 130, 155 48, 238 66 C 292 78, 320 42, 354 44"
          fill="none"
          stroke="#bfdbfe"
          stroke-width="6"
          stroke-linecap="round"
        />
        <path
          d="M 48 132 C 125 130, 155 48, 238 66 C 292 78, 320 42, 354 44"
          fill="none"
          stroke="#246bfd"
          stroke-width="3"
          stroke-dasharray="7 6"
          stroke-linecap="round"
        />
      </svg>

      <div class="pin origin">
        <span class="pin-dot"></span>
        <span class="pin-tag">{{ originLabel }}</span>
      </div>

      <div class="pin driver" *ngIf="lat !== undefined && lng !== undefined">
        <span class="pulse"></span>
        <span class="pin-dot driver-dot"></span>
        <span class="pin-tag dark">
          Driver · {{ lat | number:'1.3-3' }}, {{ lng | number:'1.3-3' }}
        </span>
      </div>

      <div class="pin dest">
        <span class="pin-dot dest-dot"></span>
        <span class="pin-tag">{{ destinationLabel }}</span>
      </div>

      <div class="map-watermark">Google Maps Ready · PostGIS WGS84</div>
    </div>
  `,
  styles: [`
    .map-frame {
      position: relative;
      height: 240px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--border-strong);
      background: linear-gradient(145deg, #eef5ff 0%, #f8fbff 60%, #edf6f3 100%);
    }

    .map-frame.compact {
      height: 185px;
    }

    .map-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(36, 107, 253, 0.06) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(36, 107, 253, 0.06) 1px, transparent 1px);
      background-size: 28px 28px;
    }

    .route-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .pin {
      position: absolute;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transform: translate(-10px, -50%);
      max-width: 65%;
    }

    .pin.origin {
      left: 10%;
      top: 74%;
    }

    .pin.driver {
      left: 48%;
      top: 38%;
    }

    .pin.dest {
      right: 6%;
      top: 24%;
      transform: translate(0, -50%);
    }

    .pin-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #102a43;
      border: 2px solid #ffffff;
      box-shadow: 0 2px 8px rgba(16, 42, 67, 0.25);
      flex-shrink: 0;
    }

    .pin-dot.driver-dot {
      background: #246bfd;
      position: relative;
      z-index: 2;
    }

    .pin-dot.dest-dot {
      background: #16a36a;
    }

    .pulse {
      position: absolute;
      left: -5px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: rgba(36, 107, 253, 0.28);
      animation: mapPulse 1.8s ease-out infinite;
    }

    @keyframes mapPulse {
      0% { transform: scale(0.7); opacity: 0.9; }
      100% { transform: scale(1.9); opacity: 0; }
    }

    .pin-tag {
      background: rgba(255, 255, 255, 0.95);
      color: var(--ink);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      box-shadow: 0 4px 12px rgba(16, 42, 67, 0.08);
    }

    .pin-tag.dark {
      background: var(--ink);
      color: #ffffff;
      border-color: var(--ink);
    }

    .map-watermark {
      position: absolute;
      right: 10px;
      bottom: 8px;
      font-size: 10px;
      font-weight: 700;
      color: var(--muted);
      background: rgba(255, 255, 255, 0.85);
      padding: 3px 8px;
      border-radius: 6px;
    }
  `],
})
export class RouteMapComponent {
  @Input() originLabel = 'Pickup';
  @Input() destinationLabel = 'Destination';
  @Input() lat?: number;
  @Input() lng?: number;
  @Input() compact = false;
}
