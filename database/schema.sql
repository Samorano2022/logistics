CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL CHECK (role IN ('CUSTOMER','AGENT','ADMIN','OPERATIONS','SUPER_ADMIN')),
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE countries (
  code CHAR(2) PRIMARY KEY,
  name TEXT NOT NULL,
  default_currency CHAR(3) NOT NULL,
  timezone TEXT
);

CREATE TABLE hubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country_code CHAR(2) REFERENCES countries(code),
  address TEXT NOT NULL,
  location GEOGRAPHY(POINT,4326),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES users(id),
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL,
  pickup_address JSONB NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  delivery_address JSONB NOT NULL,
  origin_country CHAR(2) REFERENCES countries(code),
  destination_country CHAR(2) REFERENCES countries(code),
  service_level TEXT NOT NULL,
  package_description TEXT,
  actual_weight_kg NUMERIC(10,3) NOT NULL,
  volumetric_weight_kg NUMERIC(10,3),
  chargeable_weight_kg NUMERIC(10,3),
  currency CHAR(3) NOT NULL,
  quoted_amount NUMERIC(14,2),
  status TEXT NOT NULL,
  estimated_delivery_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE shipment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  status TEXT NOT NULL,
  description TEXT,
  actor_id UUID REFERENCES users(id),
  location GEOGRAPHY(POINT,4326),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE delivery_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  agent_id UUID NOT NULL REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL
);

CREATE TABLE tracking_locations (
  id BIGSERIAL PRIMARY KEY,
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  agent_id UUID NOT NULL REFERENCES users(id),
  location GEOGRAPHY(POINT,4326) NOT NULL,
  accuracy_m NUMERIC(8,2),
  speed_mps NUMERIC(8,2),
  heading_degrees NUMERIC(6,2),
  recorded_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX tracking_locations_shipment_time_idx ON tracking_locations(shipment_id, recorded_at DESC);
CREATE INDEX tracking_locations_geo_idx ON tracking_locations USING GIST(location);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  provider TEXT NOT NULL CHECK (provider IN ('PAYSTACK','FLUTTERWAVE')),
  provider_reference TEXT UNIQUE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  currency CHAR(3) NOT NULL,
  status TEXT NOT NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE delivery_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id),
  agent_id UUID NOT NULL REFERENCES users(id),
  recipient_name TEXT,
  otp_verified_at TIMESTAMPTZ,
  photo_object_key TEXT,
  signature_object_key TEXT,
  delivered_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
