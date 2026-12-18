import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <header class="site-header">
        <div class="container nav-bar">
          <a class="brand" routerLink="/" (click)="closeMenu()">
            SAMMY<span>LOGISTICS</span>
          </a>

          <button
            type="button"
            class="menu-toggle"
            [attr.aria-expanded]="menuOpen()"
            aria-label="Toggle navigation menu"
            (click)="toggleMenu()"
          >
            {{ menuOpen() ? '✕' : '☰' }}
          </button>

          <nav class="nav-links" [class.open]="menuOpen()" aria-label="Primary">
            <a routerLink="/track" routerLinkActive="active" (click)="closeMenu()">
              Track
            </a>
            <a routerLink="/book" routerLinkActive="active" (click)="closeMenu()">
              Book
            </a>
            <a routerLink="/" fragment="services" (click)="closeMenu()">
              Services
            </a>
            @if (auth.user(); as user) {
              <a
                [routerLink]="auth.homeRouteForRole(user.role)"
                routerLinkActive="active"
                (click)="closeMenu()"
              >
                {{ user.role === 'ADMIN' ? 'Admin Console' : user.role === 'DRIVER' ? 'Driver App' : 'Dashboard' }}
              </a>
            } @else {
              <a routerLink="/auth" routerLinkActive="active" (click)="closeMenu()">
                Portals / Sign in
              </a>
            }
            <a class="nav-cta" routerLink="/book" (click)="closeMenu()">
              Send a package
            </a>
          </nav>
        </div>
      </header>

      <main class="site-main">
        <router-outlet />
      </main>

      <footer id="contact" class="site-footer">
        <div class="container footer-inner">
          <div>
            <strong>Sammy Logistics</strong>
            <span>Reliable parcel delivery, live GPS tracking, and transparent pricing.</span>
          </div>
          <div class="footer-links">
            <a routerLink="/track">Track</a>
            <a routerLink="/book">Book</a>
            <a routerLink="/auth">Portals</a>
            <a href="mailto:shipping@sammylogistics.example">shipping&#64;sammylogistics.example</a>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .site-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid #e8edf4;
    }

    .nav-bar {
      min-height: 76px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .brand {
      font-weight: 900;
      font-size: 18px;
      letter-spacing: -0.6px;
      color: #102a43;
      text-decoration: none;
      line-height: 1.1;
      flex-shrink: 0;
    }

    .brand span {
      display: block;
      font-size: 9px;
      letter-spacing: 3px;
      color: #246bfd;
      margin-top: 2px;
    }

    .menu-toggle {
      display: none;
      background: #f2f6fc;
      color: #102a43;
      border: 1px solid #dce4ee;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 16px;
      cursor: pointer;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .nav-links a {
      color: #52657c;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: color 0.15s ease;
    }

    .nav-links a:hover,
    .nav-links a.active {
      color: #102a43;
    }

    .nav-links a.active:not(.nav-cta) {
      color: #246bfd;
      font-weight: 700;
    }

    .nav-links .nav-cta {
      background: #246bfd;
      color: #ffffff;
      padding: 11px 18px;
      border-radius: 9px;
      font-weight: 700;
    }

    .nav-links .nav-cta:hover {
      background: #1956db;
      color: #ffffff;
    }

    .site-main {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .site-footer {
      border-top: 1px solid #e8edf4;
      background: #fafcff;
      padding: 26px 0;
      color: #62748a;
      font-size: 13px;
    }

    .footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .footer-inner strong {
      color: #102a43;
      margin-right: 10px;
    }

    .footer-links {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .footer-links a {
      color: #52657c;
      text-decoration: none;
    }

    .footer-links a:hover {
      color: #246bfd;
    }

    @media (max-width: 860px) {
      .menu-toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .nav-bar {
        flex-wrap: wrap;
        padding-top: 14px;
        padding-bottom: 14px;
      }

      .nav-links {
        display: none;
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
        padding: 14px 0 6px;
        border-top: 1px solid #eef2f7;
      }

      .nav-links.open {
        display: flex;
      }

      .nav-links a {
        padding: 6px 2px;
      }

      .nav-links .nav-cta {
        text-align: center;
      }
    }
  `],
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly menuOpen = signal(false);

  toggleMenu() {
    this.menuOpen.update(open => !open);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }
}
