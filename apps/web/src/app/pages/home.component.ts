import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="shell">
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">GLOBAL SHIPPING. LOCAL CARE.</p>
          <h1>Every package has a destination. <em>We get it there.</em></h1>
          <p class="lead">
            Reliable parcel delivery, transparent tracking, and smarter shipping for people and businesses around the world.
          </p>
          <div class="actions">
            <a class="primary" routerLink="/book">Book a shipment</a>
            <a class="secondary" routerLink="/track">Track a package →</a>
          </div>
          <div class="trust">
            <span>✓ Door-to-door pickup</span>
            <span>✓ Live shipment updates</span>
            <span>✓ Delivery confirmation</span>
          </div>
        </div>

        <aside class="tracking-card">
          <div class="card-top">
            <span class="dot"></span> SHIPMENT TRACKING <span class="live">LIVE</span>
          </div>
          <h2>Where is your package?</h2>
          <p>Enter your tracking number to see the latest shipment status and coordinates.</p>
          <form (ngSubmit)="trackShipment()">
            <label for="tracking">Tracking number</label>
            <input
              id="tracking"
              name="number"
              [(ngModel)]="trackingNumber"
              placeholder="e.g. SML-2026-000124"
              autocomplete="off"
              required
            >
            <button type="submit">Track shipment →</button>
          </form>
          <button type="button" class="sample-link" (click)="trySample()">
            Try sample tracking: SML-2026-000124
          </button>
        </aside>
      </section>

      <section class="stats">
        <div><b>Global reach</b><span>Connected destinations</span></div>
        <div><b>Live visibility</b><span>Real-time shipment progress updates</span></div>
        <div><b>Door to door</b><span>Pickup through verified delivery proof</span></div>
      </section>

      <section id="services" class="services">
        <p class="eyebrow">SHIPPING THAT MOVES WITH YOU</p>
        <h2>One partner. Every delivery.</h2>
        <div class="service-grid">
          <article>
            <b>01</b>
            <h3>Domestic delivery</h3>
            <p>Dependable parcel movement between cities and regions with transparent ETAs.</p>
          </article>
          <article>
            <b>02</b>
            <h3>International shipping</h3>
            <p>Cross-border shipping workflows with customs-ready documentation.</p>
          </article>
          <article>
            <b>03</b>
            <h3>Business logistics</h3>
            <p>Flexible shipping support for growing businesses and merchants.</p>
          </article>
        </div>
      </section>

      <section id="book" class="book">
        <div>
          <p class="eyebrow">READY WHEN YOU ARE</p>
          <h2>Let's get your package moving.</h2>
          <p>Start a shipment request and get an instant delivery quote.</p>
        </div>
        <a class="primary" routerLink="/book">Start shipping →</a>
      </section>
    </div>
  `,
  styles: [`
    .shell {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .hero {
      display: grid;
      grid-template-columns: 1.25fr 0.75fr;
      gap: 56px;
      align-items: center;
      padding: 72px 0 64px;
    }

    .eyebrow {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 2px;
      color: #246bfd;
      margin: 0;
    }

    .hero h1 {
      font-size: clamp(36px, 4.8vw, 62px);
      line-height: 1.06;
      letter-spacing: -0.03em;
      margin: 16px 0;
      color: #102a43;
    }

    .hero h1 em {
      font-style: normal;
      color: #246bfd;
    }

    .lead {
      font-size: 17px;
      line-height: 1.65;
      color: #62748a;
      max-width: 580px;
      margin: 0;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 20px;
      margin: 28px 0;
      flex-wrap: wrap;
    }

    .primary {
      background: #246bfd;
      color: #ffffff;
      text-decoration: none;
      padding: 13px 20px;
      border-radius: 9px;
      font-weight: 700;
      font-size: 14px;
      display: inline-block;
      transition: background 0.15s ease;
    }

    .primary:hover {
      background: #1956db;
    }

    .secondary {
      color: #52657c;
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
    }

    .secondary:hover {
      color: #246bfd;
    }

    .trust {
      display: flex;
      gap: 18px;
      flex-wrap: wrap;
      color: #60738a;
      font-size: 13px;
    }

    .tracking-card {
      padding: 28px;
      border: 1px solid #e5ebf3;
      border-radius: 18px;
      box-shadow: 0 20px 55px #102a4312;
      background: #ffffff;
    }

    .card-top {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 1.3px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .dot {
      width: 8px;
      height: 8px;
      background: #16a36a;
      border-radius: 50%;
    }

    .live {
      margin-left: auto;
      color: #16a36a;
    }

    .tracking-card h2 {
      font-size: 24px;
      margin: 22px 0 8px;
      color: #102a43;
    }

    .tracking-card p {
      color: #718198;
      font-size: 13px;
      line-height: 1.6;
      margin: 0;
    }

    label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      margin: 20px 0 8px;
      color: #102a43;
    }

    input {
      width: 100%;
      padding: 13px 14px;
      border: 1px solid #dce4ee;
      border-radius: 8px;
      font-size: 14px;
    }

    button[type="submit"] {
      width: 100%;
      margin: 12px 0 8px;
      background: #102a43;
      color: #ffffff;
      border: 0;
      border-radius: 8px;
      padding: 14px;
      font-weight: 700;
      cursor: pointer;
    }

    button[type="submit"]:hover {
      background: #1c3d5d;
    }

    .sample-link {
      background: none;
      border: 0;
      padding: 4px 0;
      color: #246bfd;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: underline;
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      padding: 26px 0;
      border-top: 1px solid #e8edf4;
      border-bottom: 1px solid #e8edf4;
    }

    .stats div {
      display: grid;
      gap: 4px;
    }

    .stats b {
      color: #102a43;
    }

    .stats span {
      font-size: 13px;
      color: #7a899c;
    }

    .services {
      padding: 68px 0;
    }

    .services h2,
    .book h2 {
      font-size: 34px;
      letter-spacing: -0.02em;
      color: #102a43;
      margin: 10px 0 24px;
    }

    .service-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
    }

    .service-grid article {
      padding: 26px;
      border: 1px solid #e6ebf2;
      border-radius: 12px;
      background: #ffffff;
    }

    .service-grid b {
      color: #246bfd;
      font-size: 14px;
    }

    .service-grid h3 {
      margin: 10px 0 8px;
      color: #102a43;
    }

    .service-grid p,
    .book p {
      color: #718198;
      line-height: 1.6;
      font-size: 14px;
      margin: 0;
    }

    .book {
      background: #f2f6fc;
      border-radius: 18px;
      padding: 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      margin-bottom: 56px;
    }

    .book h2 {
      margin-bottom: 8px;
    }

    @media (max-width: 860px) {
      .hero {
        grid-template-columns: 1fr;
        padding: 44px 0;
        gap: 32px;
      }

      .stats,
      .service-grid {
        grid-template-columns: 1fr;
      }

      .book {
        flex-direction: column;
        align-items: flex-start;
        padding: 28px;
      }
    }
  `],
})
export class HomeComponent {
  private readonly router = inject(Router);
  trackingNumber = '';

  trackShipment() {
    const trimmed = this.trackingNumber.trim().toUpperCase();
    if (!trimmed) {
      this.router.navigate(['/track']);
      return;
    }
    this.router.navigate(['/track', trimmed]);
  }

  trySample() {
    this.router.navigate(['/track', 'SML-2026-000124']);
  }
}
