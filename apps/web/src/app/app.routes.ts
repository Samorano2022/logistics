import { Routes } from "@angular/router";
import { authGuard, roleGuard } from "./core/auth.service";
import { HomeComponent } from "./pages/home.component";

export const routes: Routes = [
  {
    path: "",
    component: HomeComponent,
  },
  // {
  //   path: "",
  //   title: "Sammy Logistics — Global Shipping & Live Tracking",
  //   loadComponent: () =>
  //     import("./pages/home.component").then((m) => m.HomeComponent),
  // },
  {
    path: "track",
    title: "Track Shipment — Sammy Logistics",
    loadComponent: () =>
      import("./pages/track.component").then((m) => m.TrackComponent),
  },
  {
    path: "track/:trackingNumber",
    title: "Track Shipment — Sammy Logistics",
    loadComponent: () =>
      import("./pages/track.component").then((m) => m.TrackComponent),
  },
  {
    path: "book",
    title: "Book a Shipment — Sammy Logistics",
    loadComponent: () =>
      import("./pages/book.component").then((m) => m.BookComponent),
  },
  {
    path: "auth",
    title: "Sign In — Sammy Logistics",
    loadComponent: () =>
      import("./pages/auth.component").then((m) => m.AuthComponent),
  },
  {
    path: "customer",
    canActivate: [authGuard, roleGuard(["CUSTOMER", "ADMIN"])],
    loadComponent: () =>
      import("./features/customer/customer-shell.component").then(
        (m) => m.CustomerShellComponent,
      ),
    children: [
      {
        path: "",
        title: "Customer Dashboard — Sammy Logistics",
        loadComponent: () =>
          import("./features/customer/customer-dashboard.component").then(
            (m) => m.CustomerDashboardComponent,
          ),
      },
      {
        path: "orders",
        title: "Delivery History — Sammy Logistics",
        loadComponent: () =>
          import("./features/customer/customer-orders.component").then(
            (m) => m.CustomerOrdersComponent,
          ),
      },
      {
        path: "addresses",
        title: "Saved Addresses — Sammy Logistics",
        loadComponent: () =>
          import("./features/customer/customer-addresses.component").then(
            (m) => m.CustomerAddressesComponent,
          ),
      },
      {
        path: "payment",
        title: "Payments — Sammy Logistics",
        loadComponent: () =>
          import("./features/customer/customer-payment.component").then(
            (m) => m.CustomerPaymentComponent,
          ),
      },
      {
        path: "profile",
        title: "Customer Profile — Sammy Logistics",
        loadComponent: () =>
          import("./features/customer/customer-profile.component").then(
            (m) => m.CustomerProfileComponent,
          ),
      },
    ],
  },
  {
    path: "admin",
    canActivate: [authGuard, roleGuard(["ADMIN"])],
    loadComponent: () =>
      import("./features/admin/admin-shell.component").then(
        (m) => m.AdminShellComponent,
      ),
    children: [
      {
        path: "",
        title: "Admin Dashboard — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-dashboard.component").then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: "deliveries",
        title: "Delivery Management — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-deliveries.component").then(
            (m) => m.AdminDeliveriesComponent,
          ),
      },
      {
        path: "tracking",
        title: "Live Tracking — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-live-tracking.component").then(
            (m) => m.AdminLiveTrackingComponent,
          ),
      },
      {
        path: "drivers",
        title: "Driver Management — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-drivers.component").then(
            (m) => m.AdminDriversComponent,
          ),
      },
      {
        path: "fleet",
        title: "Fleet Management — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-fleet.component").then(
            (m) => m.AdminFleetComponent,
          ),
      },
      {
        path: "customers",
        title: "Customer Management — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-customers.component").then(
            (m) => m.AdminCustomersComponent,
          ),
      },
      {
        path: "payments",
        title: "Payment Management — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-payments.component").then(
            (m) => m.AdminPaymentsComponent,
          ),
      },
      {
        path: "pricing",
        title: "Pricing Rules — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-pricing.component").then(
            (m) => m.AdminPricingComponent,
          ),
      },
      {
        path: "reports",
        title: "Reports — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-reports.component").then(
            (m) => m.AdminReportsComponent,
          ),
      },
      {
        path: "settings",
        title: "Platform Settings — Sammy Logistics",
        loadComponent: () =>
          import("./features/admin/admin-settings.component").then(
            (m) => m.AdminSettingsComponent,
          ),
      },
    ],
  },
  {
    path: "driver",
    canActivate: [authGuard, roleGuard(["DRIVER", "ADMIN"])],
    loadComponent: () =>
      import("./features/driver/driver-shell.component").then(
        (m) => m.DriverShellComponent,
      ),
    children: [
      {
        path: "",
        title: "Driver Dashboard — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-dashboard.component").then(
            (m) => m.DriverDashboardComponent,
          ),
      },
      {
        path: "assignments",
        title: "Driver Assignments — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-assignments.component").then(
            (m) => m.DriverAssignmentsComponent,
          ),
      },
      {
        path: "deliveries/:id",
        title: "Delivery Details — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-delivery-detail.component").then(
            (m) => m.DriverDeliveryDetailComponent,
          ),
      },
      {
        path: "navigation",
        title: "Navigation — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-navigation.component").then(
            (m) => m.DriverNavigationComponent,
          ),
      },
      {
        path: "gps",
        title: "GPS Tracking — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-gps.component").then(
            (m) => m.DriverGpsComponent,
          ),
      },
      {
        path: "confirm",
        title: "Delivery Confirmation — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-confirm-delivery.component").then(
            (m) => m.DriverConfirmDeliveryComponent,
          ),
      },
      {
        path: "profile",
        title: "Driver Profile — Sammy Logistics",
        loadComponent: () =>
          import("./features/driver/driver-profile.component").then(
            (m) => m.DriverProfileComponent,
          ),
      },
    ],
  },
  { path: "**", redirectTo: "" },
];
