import { HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export type UserRole = 'CUSTOMER' | 'ADMIN' | 'DRIVER';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'ACTIVE' | 'VERIFIED';
  defaultAddress?: string;
  licenseNumber?: string;
  vehicleLabel?: string;
}

const STORAGE_KEY = 'sammy_logistics_session_v1';

const DEMO_USERS: Record<UserRole, AuthUser> = {
  CUSTOMER: {
    id: 'cust-user-01',
    fullName: 'Adaeze Okafor',
    email: 'adaeze@sammylogistics.example',
    phone: '+2348000000200',
    role: 'CUSTOMER',
    status: 'VERIFIED',
    defaultAddress: '28 Ring Road, Ibadan',
  },
  ADMIN: {
    id: 'admin-user-01',
    fullName: 'Sammy Operations Lead',
    email: 'ops@sammylogistics.example',
    phone: '+2348000000001',
    role: 'ADMIN',
    status: 'ACTIVE',
  },
  DRIVER: {
    id: 'driver-user-01',
    fullName: 'Tunde Bakare',
    email: 'tunde.driver@sammylogistics.example',
    phone: '+2348000000300',
    role: 'DRIVER',
    status: 'VERIFIED',
    licenseNumber: 'LAG-DRV-88412',
    vehicleLabel: 'Toyota Hiace Van · KJA-482XL',
  },
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly sessionSignal = signal<{ user: AuthUser; token: string } | null>(
    this.restoreSession(),
  );

  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly token = computed(() => this.sessionSignal()?.token ?? null);
  readonly isAuthenticated = computed(() => this.sessionSignal() !== null);
  readonly role = computed(() => this.sessionSignal()?.user.role ?? null);

  private restoreSession(): { user: AuthUser; token: string } | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as { user: AuthUser; token: string };
    } catch {
      return null;
    }
  }

  private persist(session: { user: AuthUser; token: string } | null) {
    this.sessionSignal.set(session);
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  loginDemo(role: UserRole) {
    const user = DEMO_USERS[role];
    this.persist({ user, token: `demo-jwt-${role.toLowerCase()}` });
  }

  loginWithEmail(email: string, role: UserRole) {
    const template = DEMO_USERS[role];
    const cleanEmail = email.trim() || template.email;
    const derivedName = cleanEmail.split('@')[0]?.replace(/[._-]/g, ' ') || template.fullName;
    this.persist({
      user: {
        ...template,
        email: cleanEmail,
        fullName: derivedName.replace(/\b\w/g, c => c.toUpperCase()),
      },
      token: `demo-jwt-${role.toLowerCase()}`,
    });
  }

  registerCustomer(payload: { fullName: string; email: string; phone: string }) {
    this.persist({
      user: {
        id: `cust-${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
      token: 'demo-jwt-customer',
    });
  }

  updateProfile(patch: Partial<AuthUser>) {
    const current = this.sessionSignal();
    if (!current) return;
    this.persist({
      ...current,
      user: { ...current.user, ...patch },
    });
  }

  logout() {
    this.persist(null);
    this.router.navigate(['/auth']);
  }

  homeRouteForRole(role: UserRole): string {
    switch (role) {
      case 'ADMIN':
        return '/admin';
      case 'DRIVER':
        return '/driver';
      default:
        return '/customer';
    }
  }
}

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  return router.createUrlTree(['/auth']);
};

export function roleGuard(allowed: UserRole[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const currentRole = auth.role();
    if (!currentRole) return router.createUrlTree(['/auth']);
    if (allowed.includes(currentRole)) return true;
    return router.createUrlTree([auth.homeRouteForRole(currentRole)]);
  };
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  if (!token) return next(req);
  return next(
    req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};
