# SAMMY LOGISTICS
## Technical Requirements Document (TRD)

**Document Version:** 1.0  
**Product:** Sammy Logistics  
**Architecture:** Modular Full-Stack Web Application  
**Frontend:** Angular  
**Backend:** NestJS  
**Database:** PostgreSQL + PostGIS  
**Caching / Queues:** Redis  
**Maps:** Google Maps Platform  
**Payment Providers:** Paystack and Flutterwave

---

## 1. Technical Overview

Sammy Logistics will be developed using a modular architecture consisting of:

1. Customer-facing web application.
2. Administrator web dashboard.
3. Driver mobile application or Progressive Web App (PWA).
4. Centralized backend API.
5. Relational database.
6. Real-time tracking infrastructure.
7. Third-party payment and mapping integrations.

The backend will serve as the central source of truth for orders, users, delivery assignments, payment records, and driver locations.

The system will use REST APIs for standard operations and WebSockets for real-time location and delivery-status communication.

## 2. Recommended Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Customer frontend | Angular 20+ | Customer website |
| Admin frontend | Angular 20+ | Management dashboard |
| Driver interface | Angular PWA | Mobile driver application |
| Backend | NestJS | Business logic and API |
| Runtime | Node.js LTS | Backend execution |
| Database | PostgreSQL | Persistent storage |
| Geospatial database | PostGIS | Location queries |
| Cache | Redis | Fast temporary data |
| Real-time | Socket.IO / WebSockets | Live tracking |
| Queue processing | BullMQ + Redis | Background jobs |
| Maps | Google Maps Platform | Maps, routing and geocoding |
| Payments | Paystack / Flutterwave | Payment processing |
| Authentication | JWT + refresh tokens | User authentication |
| File storage | S3-compatible storage | Delivery evidence and documents |
| API documentation | Swagger / OpenAPI | Developer documentation |
| Containerization | Docker | Deployment consistency |
| Reverse proxy | Nginx | Request routing |
| Monitoring | Sentry + infrastructure monitoring | Error and performance tracking |

The exact Angular and Node.js versions should be pinned to compatible, supported releases during project initialization.

## 3. System Architecture

### 3.1 High-Level Architecture

```text
                  USERS
                    |
        +-----------+-----------+
        |           |           |
     CUSTOMER      ADMIN       DRIVER
      ANGULAR      ANGULAR      PWA
        |           |           |
        +-----------+-----------+
                    |
               HTTPS / WSS
                    |
              NGINX / CDN
                    |
             NESTJS BACKEND
                    |
   +----------------+----------------+
   |                |                |
 REST API       WEBSOCKET        BACKGROUND
 MODULES        GATEWAY           WORKERS
   |                |                |
   +----------------+----------------+
                    |
        +-----------+-----------+
        |           |           |
    POSTGRESQL    REDIS       STORAGE
    + POSTGIS     CACHE       S3
        |
   BUSINESS DATA

 External Integrations:
   - Google Maps Platform
   - Paystack
   - Flutterwave
   - Email / SMS / Push Notifications
```

### 3.2 Architecture Approach

Use a modular monolith for the initial release rather than starting with microservices.

This provides:
- Easier development and deployment.
- Centralized business logic.
- Simpler database transactions.
- Lower infrastructure complexity.
- Clear separation of application modules.

The modules should be designed so that high-traffic components, such as tracking and notifications, can be separated into independent services later.

## 4. Frontend Architecture

### 4.1 Angular Application Structure

Recommended monorepo structure:

```text
sammy-logistics/
│
├── apps/
│   ├── customer-web/
│   ├── admin-web/
│   ├── driver-app/
│   └── api/
│
├── libs/
│   ├── shared-ui/
│   ├── shared-models/
│   ├── authentication/
│   ├── api-client/
│   ├── map-components/
│   ├── tracking/
│   └── utilities/
│
├── infrastructure/
│   ├── docker/
│   └── nginx/
│
├── docs/
│   ├── PRD.md
│   ├── TRD.md
│   └── API.md
│
├── docker-compose.yml
└── README.md
```

### 4.2 Frontend Modules

Customer:
- Authentication.
- Dashboard.
- Booking.
- Address selection.
- Payment.
- Shipment tracking.
- Delivery history.
- Profile.

Administrator:
- Dashboard.
- Delivery management.
- Live tracking.
- Driver management.
- Fleet management.
- Customer management.
- Payment management.
- Pricing.
- Reports.
- Settings.

Driver:
- Authentication.
- Dashboard.
- Assignments.
- Delivery details.
- Navigation.
- GPS tracking.
- Delivery confirmation.
- Profile.

### 4.3 Frontend Requirements

- Use Angular standalone components.
- Use lazy-loaded feature routes.
- Use Angular services for API communication.
- Use reactive forms for booking and authentication.
- Use route guards for authorization.
- Use HTTP interceptors for token handling.
- Use RxJS for asynchronous data streams.
- Use responsive layouts.
- Use a shared component library and design system.
- Use environment-specific configurations.

## 5. Backend Architecture

NestJS should be divided into the following modules:

| Module | Responsibility |
|---|---|
| AuthModule | Authentication and authorization |
| UsersModule | User accounts and profiles |
| CustomersModule | Customer management |
| DriversModule | Driver management |
| VehiclesModule | Fleet management |
| OrdersModule | Delivery order management |
| BookingModule | Delivery booking |
| PricingModule | Delivery price calculation |
| AssignmentModule | Driver assignment |
| TrackingModule | GPS and location updates |
| MapsModule | Google Maps integration |
| PaymentsModule | Payment processing |
| NotificationsModule | Notifications |
| ProofOfDeliveryModule | Delivery evidence |
| ReportsModule | Analytics and reports |
| SupportModule | Customer complaints |
| SettingsModule | System configurations |
| AuditModule | Administrative activity logs |

Each module should contain:
- Controllers.
- Services.
- DTOs.
- Entities or models.
- Validation rules.
- Authorization policies.
- Unit tests.

## 6. Database Design

Use PostgreSQL as the primary database and PostGIS for geographical operations.

### 6.1 Core Database Tables

**users**

| Field | Type |
|---|---|
| id | UUID |
| full_name | VARCHAR |
| email | VARCHAR |
| phone | VARCHAR |
| password_hash | VARCHAR |
| role | ENUM |
| status | ENUM |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

**customers**

| Field | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| default_address | TEXT |
| account_type | VARCHAR |
| created_at | TIMESTAMP |

**drivers**

| Field | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| license_number | VARCHAR |
| verification_status | ENUM |
| availability_status | ENUM |
| assigned_vehicle_id | UUID |
| created_at | TIMESTAMP |

**vehicles**

| Field | Type |
|---|---|
| id | UUID |
| registration_number | VARCHAR |
| vehicle_type | VARCHAR |
| capacity | DECIMAL |
| status | ENUM |
| created_at | TIMESTAMP |

**delivery_orders**

| Field | Type |
|---|---|
| id | UUID |
| tracking_number | VARCHAR UNIQUE |
| customer_id | UUID |
| pickup_address | TEXT |
| pickup_location | GEOGRAPHY(Point, 4326) |
| destination_address | TEXT |
| destination_location | GEOGRAPHY(Point, 4326) |
| package_description | TEXT |
| package_weight | DECIMAL |
| delivery_fee | DECIMAL |
| currency | VARCHAR |
| status | ENUM |
| payment_status | ENUM |
| scheduled_at | TIMESTAMP |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

**delivery_assignments**

| Field | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| driver_id | UUID |
| assigned_by | UUID |
| assigned_at | TIMESTAMP |
| accepted_at | TIMESTAMP |
| status | ENUM |

**driver_locations**

| Field | Type |
|---|---|
| id | UUID |
| driver_id | UUID |
| location | GEOGRAPHY(Point, 4326) |
| latitude | DECIMAL |
| longitude | DECIMAL |
| heading | DECIMAL |
| speed | DECIMAL |
| accuracy | DECIMAL |
| recorded_at | TIMESTAMP |

**delivery_status_history**

| Field | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| previous_status | VARCHAR |
| new_status | VARCHAR |
| updated_by | UUID |
| notes | TEXT |
| created_at | TIMESTAMP |

**payments**

| Field | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| customer_id | UUID |
| provider | ENUM |
| provider_reference | VARCHAR |
| amount | DECIMAL |
| currency | VARCHAR |
| status | ENUM |
| paid_at | TIMESTAMP |
| created_at | TIMESTAMP |

**proof_of_delivery**

| Field | Type |
|---|---|
| id | UUID |
| order_id | UUID |
| driver_id | UUID |
| recipient_name | VARCHAR |
| otp_verified | BOOLEAN |
| signature_url | TEXT |
| photograph_url | TEXT |
| delivery_notes | TEXT |
| delivered_at | TIMESTAMP |

**notifications**

| Field | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| title | VARCHAR |
| message | TEXT |
| type | VARCHAR |
| read_at | TIMESTAMP |
| created_at | TIMESTAMP |

Additional tables should include saved addresses, refunds, pricing rules, service areas, support tickets, audit logs, and notification preferences.

### 6.2 Database Relationships

- One user can have one customer profile or one driver profile, depending on their account role.
- One customer can create multiple delivery orders.
- One delivery order can have multiple historical assignments, but only one active assignment at a time.
- One driver can handle multiple delivery assignments over time.
- One vehicle can be assigned to a driver according to fleet rules.
- One delivery order can have multiple payment attempts.
- One delivery order can have multiple status history records.
- One completed order should have a proof-of-delivery record.

### 6.3 Database Indexing

Create indexes for:
- users.email
- users.phone
- delivery_orders.tracking_number
- delivery_orders.customer_id
- delivery_orders.status
- delivery_assignments.driver_id
- payments.provider_reference
- driver_locations.driver_id
- driver_locations.recorded_at

Use GiST indexes for PostGIS location columns.

For driver locations, establish a retention and archival policy to prevent the tracking table from growing indefinitely.

## 7. Google Maps Platform Integration

### 7.1 Required Google APIs

| Google API | Purpose |
|---|---|
| Maps JavaScript API | Render interactive maps |
| Places API | Address and place autocomplete |
| Geocoding API | Convert addresses to coordinates |
| Routes API | Calculate routes and ETAs |
| Route Matrix API | Compare travel time and distance across drivers and destinations |

Use the current supported Google Maps APIs and their associated billing configuration.

### 7.2 Address Selection

When a customer enters an address:

1. Frontend displays Google Places autocomplete.
2. Customer selects an address.
3. Frontend obtains the selected place's coordinates.
4. Backend validates and stores the address and coordinates.
5. Maps service calculates the route.

Store coordinates in PostGIS using latitude and longitude in WGS84 (SRID 4326).

### 7.3 Route Calculation

The backend should calculate:
- Route distance.
- Estimated travel duration.
- Route geometry or encoded polyline.
- Relevant route information.

The distance and duration returned by Google should be used as inputs to the pricing engine.

Do not trust client-submitted delivery fees or distances without backend verification.

### 7.4 Live GPS Tracking

This is one of the most important technical features.

**Tracking workflow:**

1. Driver logs in.
2. Driver accepts an active delivery.
3. Driver grants location permission.
4. Driver application requests GPS coordinates.
5. Application sends coordinates to the backend.
6. Backend validates the driver and active assignment.
7. Backend stores the latest location.
8. Backend broadcasts the update through WebSockets.
9. Customer tracking screen receives the new coordinates.
10. Google Map updates the driver marker.

Recommended initial tracking intervals:
- Every 5–10 seconds while actively moving, subject to battery and network conditions.
- Less frequently when stationary.
- Stop active delivery tracking after completion or cancellation.

Each location update should include:

```json
{
  "latitude": 7.3775,
  "longitude": 3.9470,
  "heading": 180,
  "speed": 8.5,
  "accuracy": 12,
  "recordedAt": "2026-12-13T12:00:00Z"
}
```

These coordinates are illustrative.

**Important technical limitation:** Browser-based GPS tracking on a PWA can be interrupted when the application is backgrounded, the browser suspends execution, or the device restricts location access. For dependable background tracking, consider a native driver application or a suitable native location-tracking implementation in a later phase.

### 7.5 WebSocket Events

Suggested events:

| Event | Direction | Purpose |
|---|---|---|
| driver:location:update | Driver → Backend | Send GPS update |
| tracking:location | Backend → Customer | Broadcast driver location |
| delivery:status:update | Backend → Clients | Update order status |
| delivery:assigned | Backend → Driver | Notify assignment |
| delivery:accepted | Driver → Backend | Confirm assignment |
| tracking:subscribe | Customer → Backend | Subscribe to order |
| tracking:unsubscribe | Customer → Backend | Leave tracking session |

Every tracking subscription must be authorized against the delivery order.

### 7.6 Tracking Reliability

The platform should:
- Store the last known driver location.
- Display the time of the last GPS update.
- Show a stale-location indicator when updates stop.
- Avoid displaying old coordinates as if they were live.
- Reconnect WebSocket sessions automatically.
- Retrieve the latest location after reconnection.

## 8. Payment Integration

### 8.1 Payment Providers

Integrate:
- Paystack.
- Flutterwave.

### 8.2 Payment Workflow

1. Customer confirms delivery.
2. Backend calculates the final delivery amount.
3. Customer selects a payment provider.
4. Backend creates a payment initialization request.
5. Customer completes payment through the provider.
6. Provider sends a webhook to the backend.
7. Backend verifies the transaction with the provider.
8. Backend updates payment status.
9. Delivery order becomes eligible for assignment.

### 8.3 Payment Security

- Never store card details.
- Never trust the frontend payment-success redirect alone.
- Verify webhook signatures.
- Verify transaction amount, currency, reference, and status.
- Use idempotency to prevent duplicate payment processing.
- Maintain a complete payment audit trail.
- Implement refund processing and reconciliation.

## 9. API Architecture

Use RESTful endpoints with versioning:

`/api/v1/`

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register user |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh token |
| POST | /auth/logout | Logout |
| POST | /auth/forgot-password | Request password reset |
| POST | /auth/reset-password | Reset password |

### Customer and Booking

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /customers/profile | Get customer profile |
| PUT | /customers/profile | Update profile |
| POST | /deliveries/quote | Calculate delivery quote |
| POST | /deliveries | Create delivery |
| GET | /deliveries | List customer deliveries |
| GET | /deliveries/:id | Get delivery details |
| GET | /deliveries/track/:trackingNumber | Track delivery |

### Driver

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /drivers/me | Driver profile |
| GET | /drivers/assignments | Driver assignments |
| POST | /drivers/assignments/:id/accept | Accept assignment |
| POST | /drivers/assignments/:id/reject | Reject assignment |
| POST | /drivers/location | Submit GPS update |
| PATCH | /drivers/availability | Update availability |

### Delivery Management

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /admin/deliveries | List all deliveries |
| POST | /admin/deliveries/:id/assign | Assign driver |
| PATCH | /admin/deliveries/:id/status | Update status |
| POST | /deliveries/:id/proof | Submit delivery evidence |
| GET | /admin/drivers | List drivers |
| GET | /admin/fleet | View fleet |

### Payments

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /payments/initialize | Initialize payment |
| GET | /payments/:id | Get payment details |
| POST | /payments/webhooks/paystack | Paystack webhook |
| POST | /payments/webhooks/flutterwave | Flutterwave webhook |
| POST | /payments/:id/refund | Initiate refund |

### WebSocket Authorization

WebSocket connections must authenticate using a valid access token.

Customers may subscribe only to their own authorized delivery orders. Drivers may publish locations only for their own authenticated account and active assignment. Administrators may access tracking information according to their permissions.

## 10. Delivery Pricing Engine

Pricing must be calculated on the backend.

Recommended pricing formula:

```text
Delivery Fee =
Base Fee
+ (Billable Distance × Rate Per KM)
+ Weight Surcharge
+ Package Surcharge
+ Priority Fee
+ Additional Service Fees
```

Example:

| Component | Amount |
|---|---:|
| Base fee | ₦1,000 |
| Distance: 12 km × ₦150 | ₦1,800 |
| Weight surcharge | ₦500 |
| Priority fee | ₦300 |
| Total | ₦3,600 |

The figures are illustrative and should be configurable by administrators.

Additional rules:
- Define a minimum delivery fee.
- Define billable distance and rounding rules.
- Support different vehicle categories.
- Support service-area restrictions.
- Support different currencies and regional price configurations.

## 11. Notification Infrastructure

Notification channels:
- In-app notifications.
- Email.
- SMS.
- Push notifications.

Trigger notifications for:
- Account registration.
- Successful payment.
- Delivery booking.
- Driver assignment.
- Driver acceptance.
- Package pickup.
- Delivery in transit.
- Delivery delays.
- Successful delivery.
- Failed delivery.
- Cancellation.
- Refund status.

Use a background queue for notification processing to prevent delays in API responses.

## 12. Security Requirements

**Authentication**
- Password hashing using Argon2id or bcrypt.
- Short-lived access tokens.
- Secure refresh-token handling.
- Multi-factor authentication for privileged users where appropriate.

**Authorization**
- Role-based access control.
- Resource-level authorization.
- Restricted administrative actions.
- Driver-to-assignment ownership checks.

**Application Security**
- HTTPS everywhere.
- Input validation.
- SQL injection prevention through parameterized queries/ORM.
- Rate limiting.
- CORS restrictions.
- CSRF protection where cookie-based authentication is used.
- Secure HTTP headers.
- Audit logging.

**Google Maps Security**
- Restrict browser API keys by HTTP referrer and allowed APIs.
- Restrict server-side keys by API and server/network permissions.
- Keep server API keys out of frontend source code.
- Monitor usage and billing.

**Privacy**
- Request location permission explicitly.
- Track drivers only for legitimate operational purposes.
- Limit access to customer and driver location information.
- Define retention periods for GPS records and delivery evidence.
- Provide appropriate privacy notices and data deletion processes.

## 13. Infrastructure and Deployment

Recommended deployment structure:

```text
Production Environment
│
├── Frontend
│   ├── Customer Website
│   ├── Admin Dashboard
│   └── Driver PWA
│
├── Backend
│   ├── NestJS API
│   ├── WebSocket Gateway
│   └── Background Workers
│
├── Database
│   ├── PostgreSQL
│   └── PostGIS
│
├── Cache
│   └── Redis
│
└── External Services
    ├── Google Maps
    ├── Paystack
    ├── Flutterwave
    ├── Email
    ├── SMS
    └── Object Storage
```

Use separate environments:
- Development.
- Staging.
- Production.

Deployment requirements:
- Dockerized services.
- Automated CI/CD.
- Database migrations.
- Database backups.
- Centralized logging.
- Application monitoring.
- Error tracking.
- SSL certificates.
- Environment-based secrets.
- Health checks.

## 14. Testing Requirements

**Unit Testing**
- Authentication.
- Delivery pricing.
- Order creation.
- Driver assignment.
- Payment verification.
- Delivery status transitions.

**Integration Testing**
- Google Maps integration.
- Payment webhooks.
- Database transactions.
- Redis and queue processing.
- WebSocket communication.

**End-to-End Testing**
- Customer registration.
- Booking a delivery.
- Payment completion.
- Driver assignment.
- GPS tracking.
- Delivery confirmation.

**Performance Testing**
- Concurrent users.
- Multiple active drivers.
- High-volume location updates.
- WebSocket reconnections.
- Dashboard reporting queries.

**Security Testing**
- Unauthorized tracking access.
- Role escalation.
- Invalid payment callbacks.
- Token misuse.
- API rate-limit enforcement.

## 15. Suggested Development Phases

| Phase | Scope |
|---|---|
| Phase 1 | Project setup, architecture, database and authentication |
| Phase 2 | Customer website and delivery booking |
| Phase 3 | Google Maps and pricing engine |
| Phase 4 | Payment integration |
| Phase 5 | Admin dashboard and driver management |
| Phase 6 | Driver application and GPS tracking |
| Phase 7 | Real-time customer tracking and notifications |
| Phase 8 | Proof of delivery, reports and analytics |
| Phase 9 | Testing, security and deployment |

## 16. Technical Acceptance Criteria

The technical implementation is accepted when:

1. All three interfaces communicate with the same backend.
2. Authentication and role-based authorization work correctly.
3. Delivery orders are stored and retrieved successfully.
4. Google Maps can display pickup and destination locations.
5. The backend can calculate and validate delivery quotes.
6. Payment providers return verifiable transaction results.
7. Drivers can submit GPS updates.
8. GPS updates are stored and broadcast to authorized viewers.
9. Customer maps update without requiring a page refresh.
10. Delivery status transitions follow the defined business rules.
11. Delivery evidence is stored securely.
12. WebSocket reconnection and stale-location handling work.
13. Automated tests cover critical workflows.
14. The application is deployable to staging and production environments.

---

**End of Technical Requirements Document**
