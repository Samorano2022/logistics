import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="portal-mobile-bar">
      <strong>Customer Portal</strong>
      <button type="button" class="btn-outline btn-sm" (click)="drawerOpen.set(!drawerOpen())">
        {{ drawerOpen() ? 'Close menu' : 'Portal menu' }}
      </button>
    </div>

    <div class="portal-shell">
      <aside class="portal-sidebar" [class.open]="drawerOpen()">
        <div class="portal-role-box">
          <strong>{{ auth.user()?.fullName }}</strong>
          <span>Customer Account · {{ auth.user()?.email }}</span>
        </div>

        <nav class="portal-nav" aria-label="Customer navigation">
          <a routerLink="/customer" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="drawerOpen.set(false)">
            Dashboard
          </a>
          <a routerLink="/book" (click)="drawerOpen.set(false)">
            Book Delivery
          </a>
          <a routerLink="/customer/orders" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Delivery History
          </a>
          <a routerLink="/customer/addresses" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Saved Addresses
          </a>
          <a routerLink="/customer/payment" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Payments &amp; Checkout
          </a>
          <a routerLink="/track" (click)="drawerOpen.set(false)">
            Live Tracking
          </a>
          <a routerLink="/customer/profile" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Profile &amp; Preferences
          </a>
        </nav>

        <button type="button" class="btn-outline btn-sm" (click)="auth.logout()">
          Sign out
        </button>
      </aside>

      <section class="portal-content">
        <router-outlet />
      </section>
    </div>
  `,
})
export class CustomerShellComponent {
  readonly auth = inject(AuthService);
  readonly drawerOpen = signal(false);
}
