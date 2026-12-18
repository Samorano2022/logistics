# Logistics — Engineering Starter

Global parcel shipping and delivery platform starter using Angular + NestJS.

## Applications
- `apps/web`: Angular customer/admin web foundation (role-based route structure to extend).
- `apps/api`: NestJS modular-monolith API foundation.
- `database/schema.sql`: PostgreSQL/PostGIS initial schema.
- `docs/TRD.md`: Technical Requirements Document.
- `infra/docker-compose.yml`: Local PostgreSQL/PostGIS and Redis.

## Important implementation notes
This is an engineering starter, not a production-ready deployed system. Payment credentials, maps credentials, SMS/email providers, production secrets, domain configuration, CI/CD, security review, and end-to-end tests must be added before launch.

## Recommended setup
1. Install Node.js LTS and Angular CLI.
2. Install dependencies in `apps/api` and `apps/web`.
3. Configure environment variables using `.env.example`.
4. Start PostgreSQL/PostGIS and Redis with `docker compose -f infra/docker-compose.yml up -d`.
5. Run API and web applications in separate terminals.

## Architecture decision
Start with a modular monolith in NestJS. Keep domain boundaries clear so high-volume modules can be extracted later if justified by operational scale.

## Real-time GPS
The agent interface must request location permission and transmit location only during an active assigned delivery/shift. A browser/PWA may be suspended in the background on some mobile operating systems. For reliable background GPS, package the Angular agent experience with Capacitor and validate native background-location behavior on supported devices.
