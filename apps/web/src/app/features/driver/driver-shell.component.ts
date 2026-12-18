import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="driver-layout">
      <aside class="driver-sidebar">
        <div class="portal-role-box">
          <strong>{{ auth.user()?.fullName }}</strong>
          <span>{{ auth.user()?.vehicleLabel || 'Driver PWA' }}</span>
        </div>

        <nav class="portal-nav" aria-label="Driver desktop navigation">
          <a routerLink="/driver" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            Dashboard
          </a>
          <a routerLink="/driver/assignments" routerLinkActive="active">
            Assignments
          </a>
          <a routerLink="/driver/navigation" routerLinkActive="active">
            Navigation
          </a>
          <a routerLink="/driver/gps" routerLinkActive="active">
            GPS Tracking
          </a>
          <a routerLink="/driver/confirm" routerLinkActive="active">
            Delivery Confirmation
          </a>
          <a routerLink="/driver/profile" routerLinkActive="active">
            Profile
          </a>
        </nav>

        <button type="button" class="btn-outline btn-sm" (click)="auth.logout()">
          Sign out
        </button>
      </aside>

      <section class="driver-content">
        <router-outlet />
      </section>

      <nav class="driver-bottom-nav" aria-label="Driver mobile navigation">
        <a routerLink="/driver" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
          <span>Home</span>
        </a>
        <a routerLink="/driver/assignments" routerLinkActive="active">
          <span>Jobs</span>
        </a>
        <a routerLink="/driver/navigation" routerLinkActive="active">
          <span>Route</span>
        </a>
        <a routerLink="/driver/gps" routerLinkActive="active">
          <span>GPS</span>
        </a>
        <a routerLink="/driver/confirm" routerLinkActive="active">
          <span>POD</span>
        </a>
        <a routerLink="/driver/profile" routerLinkActive="active">
          <span>Profile</span>
        </a>
      </nav>
    </div>
  `,
  styles: [`
    .driver-layout {
      flex: 1;
      display: grid;
      grid-template-columns: 244px minmax(0, 1fr);
      background: var(--surface);
      min-height: calc(100vh - 140px);
    }

    .driver-sidebar {
      background: var(--white);
      border-right: 1px solid var(--border);
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .driver-content {
      padding: 26px;
      min-width: 0;
    }

    .driver-bottom-nav {
      display: none;
    }

    @media (max-width: 900px) {
      .driver-layout {
        grid-template-columns: 1fr;
        padding-bottom: 68px;
      }

      .driver-sidebar {
        display: none;
      }

      .driver-content {
        padding: 18px 16px;
      }

      .driver-bottom-nav {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 60;
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        background: var(--white);
        border-top: 1px solid var(--border);
        box-shadow: 0 -6px 20px rgba(16, 42, 67, 0.08);
      }

      .driver-bottom-nav a {
        text-align: center;
        padding: 14px 4px;
        text-decoration: none;
        font-size: 12px;
        font-weight: 700;
        color: var(--muted);
      }

      .driver-bottom-nav a.active {
        color: var(--brand);
        background: var(--brand-soft);
      }
    }
  `],
})
export class DriverShellComponent {
  readonly auth = inject(AuthService);
  readonly online = signal(true);
}
