import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="portal-mobile-bar">
      <strong>Admin Operations</strong>
      <button type="button" class="btn-outline btn-sm" (click)="drawerOpen.set(!drawerOpen())">
        {{ drawerOpen() ? 'Close menu' : 'Admin menu' }}
      </button>
    </div>

    <div class="portal-shell">
      <aside class="portal-sidebar" [class.open]="drawerOpen()">
        <div class="portal-role-box">
          <strong>{{ auth.user()?.fullName }}</strong>
          <span>Administrator Console</span>
        </div>

        <nav class="portal-nav" aria-label="Admin navigation">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="drawerOpen.set(false)">
            Dashboard
          </a>
          <a routerLink="/admin/deliveries" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Delivery Management
          </a>
          <a routerLink="/admin/tracking" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Live Tracking
          </a>
          <a routerLink="/admin/drivers" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Driver Management
          </a>
          <a routerLink="/admin/fleet" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Fleet Management
          </a>
          <a routerLink="/admin/customers" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Customer Management
          </a>
          <a routerLink="/admin/payments" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Payment Management
          </a>
          <a routerLink="/admin/pricing" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Pricing Engine
          </a>
          <a routerLink="/admin/reports" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Reports &amp; Analytics
          </a>
          <a routerLink="/admin/settings" routerLinkActive="active" (click)="drawerOpen.set(false)">
            Settings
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
export class AdminShellComponent {
  readonly auth = inject(AuthService);
  readonly drawerOpen = signal(false);
}
