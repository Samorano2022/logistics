import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, UserRole } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="auth-page">
      <div class="container auth-grid">
        <div class="auth-intro">
          <p class="eyebrow">SAMMY LOGISTICS PLATFORM</p>
          <h1>One workspace for customers, dispatchers, and drivers.</h1>
          <p class="muted">
            Sign in with your account or launch a role-based workspace directly to preview responsive customer, admin, and driver interfaces.
          </p>

          <div class="demo-cards">
            <button type="button" class="demo-card" (click)="quickEnter('CUSTOMER')">
              <span class="ui-badge info">Customer</span>
              <strong>Customer Portal</strong>
              <span>Book deliveries, pay with Paystack/Flutterwave, track &amp; manage addresses.</span>
            </button>
            <button type="button" class="demo-card" (click)="quickEnter('ADMIN')">
              <span class="ui-badge warning">Admin</span>
              <strong>Admin Operations</strong>
              <span>Manage orders, assign drivers, fleet, pricing rules, payments &amp; reports.</span>
            </button>
            <button type="button" class="demo-card" (click)="quickEnter('DRIVER')">
              <span class="ui-badge success">Driver PWA</span>
              <strong>Driver Mobile App</strong>
              <span>Accept jobs, navigate routes, broadcast GPS, and submit delivery proof.</span>
            </button>
          </div>
        </div>

        <div class="ui-card auth-card">
          <div class="auth-tabs" role="tablist">
            <button
              type="button"
              [class.active]="mode() === 'login'"
              (click)="mode.set('login')"
            >
              Sign in
            </button>
            <button
              type="button"
              [class.active]="mode() === 'register'"
              (click)="mode.set('register')"
            >
              Create account
            </button>
            <button
              type="button"
              [class.active]="mode() === 'reset'"
              (click)="mode.set('reset')"
            >
              Reset password
            </button>
          </div>

          @if (notice()) {
            <div class="ui-alert success">{{ notice() }}</div>
          }

          @if (mode() === 'login') {
            <form [formGroup]="loginForm" (ngSubmit)="submitLogin()" class="auth-form">
              <label class="ui-field">
                Email address
                <input class="ui-input" type="email" formControlName="email" placeholder="you@example.com">
              </label>
              <label class="ui-field">
                Password
                <input class="ui-input" type="password" formControlName="password" placeholder="••••••••">
              </label>
              <label class="ui-field">
                Workspace role
                <select class="ui-select" formControlName="role">
                  <option value="CUSTOMER">Customer</option>
                  <option value="ADMIN">Administrator</option>
                  <option value="DRIVER">Driver</option>
                </select>
              </label>
              <button type="submit" class="btn-primary full-btn">Sign in to workspace</button>
            </form>
          }

          @if (mode() === 'register') {
            <form [formGroup]="registerForm" (ngSubmit)="submitRegister()" class="auth-form">
              <label class="ui-field">
                Full name
                <input class="ui-input" formControlName="fullName" placeholder="Adaeze Okafor">
              </label>
              <label class="ui-field">
                Email address
                <input class="ui-input" type="email" formControlName="email" placeholder="adaeze@example.com">
              </label>
              <label class="ui-field">
                Phone number
                <input class="ui-input" formControlName="phone" placeholder="+2348000000200">
              </label>
              <label class="ui-field">
                Password
                <input class="ui-input" type="password" formControlName="password" placeholder="Minimum 6 characters">
              </label>
              <button type="submit" class="btn-primary full-btn">Create customer account</button>
            </form>
          }

          @if (mode() === 'reset') {
            <form [formGroup]="resetForm" (ngSubmit)="submitReset()" class="auth-form">
              <p class="muted small">
                Enter your registered email address and we will send password recovery instructions.
              </p>
              <label class="ui-field">
                Account email
                <input class="ui-input" type="email" formControlName="email" placeholder="you@example.com">
              </label>
              <button type="submit" class="btn-primary full-btn">Send reset link</button>
            </form>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .auth-page {
      flex: 1;
      background: var(--surface);
      padding: 48px 0 64px;
    }

    .auth-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
      gap: 36px;
      align-items: start;
    }

    .auth-intro h1 {
      font-size: clamp(28px, 3.8vw, 42px);
      line-height: 1.12;
      letter-spacing: -0.02em;
      color: var(--ink);
      margin: 10px 0 12px;
    }

    .demo-cards {
      display: grid;
      gap: 12px;
      margin-top: 24px;
    }

    .demo-card {
      text-align: left;
      background: var(--white);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px 18px;
      cursor: pointer;
      display: grid;
      gap: 5px;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }

    .demo-card:hover {
      border-color: var(--brand);
      transform: translateY(-1px);
    }

    .demo-card strong {
      font-size: 15px;
      color: var(--ink);
    }

    .demo-card span:last-child {
      font-size: 13px;
      color: var(--muted);
    }

    .auth-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      background: var(--surface);
      padding: 5px;
      border-radius: 10px;
      margin-bottom: 20px;
    }

    .auth-tabs button {
      border: 0;
      background: transparent;
      padding: 9px 10px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      color: var(--muted);
      cursor: pointer;
    }

    .auth-tabs button.active {
      background: var(--white);
      color: var(--ink);
      box-shadow: 0 2px 8px rgba(16, 42, 67, 0.08);
    }

    .auth-form {
      display: grid;
      gap: 14px;
    }

    .full-btn {
      width: 100%;
      margin-top: 6px;
    }

    @media (max-width: 900px) {
      .auth-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 480px) {
      .auth-tabs {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class AuthComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<'login' | 'register' | 'reset'>('login');
  readonly notice = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    email: ['adaeze@sammylogistics.example', [Validators.required, Validators.email]],
    password: ['password123', [Validators.required, Validators.minLength(4)]],
    role: ['CUSTOMER' as UserRole, Validators.required],
  });

  readonly registerForm = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  readonly resetForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  quickEnter(role: UserRole) {
    this.auth.loginDemo(role);
    this.router.navigate([this.auth.homeRouteForRole(role)]);
  }

  submitLogin() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { email, role } = this.loginForm.getRawValue();
    this.auth.loginWithEmail(email, role);
    this.router.navigate([this.auth.homeRouteForRole(role)]);
  }

  submitRegister() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    const { fullName, email, phone } = this.registerForm.getRawValue();
    this.auth.registerCustomer({ fullName, email, phone });
    this.router.navigate(['/customer']);
  }

  submitReset() {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }
    const { email } = this.resetForm.getRawValue();
    this.notice.set(`Password reset instructions prepared for ${email}.`);
  }
}
