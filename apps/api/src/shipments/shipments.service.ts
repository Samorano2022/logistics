import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { CreateShipmentDto } from './dto/create-shipment.dto';

export interface ShipmentStatusEvent {
  status: string;
  description: string;
  occurredAt: string;
}

export interface ShipmentLocation {
  lat: number;
  lng: number;
  recordedAt: string;
}

export interface ShipmentRecord extends CreateShipmentDto {
  id: string;
  trackingNumber: string;
  status: string;
  currency: string;
  quotedAmount: number;
  estimatedDeliveryAt: string;
  createdAt: string;
  statusHistory: ShipmentStatusEvent[];
  lastLocation?: ShipmentLocation;
}

@Injectable()
export class ShipmentsService {
  // Replace in-memory storage with a PostgreSQL repository before production.
  private readonly records = new Map<string, ShipmentRecord>();
  private readonly trackingIndex = new Map<string, string>();

  constructor() {
    this.seedDemoShipment();
  }

  private seedDemoShipment() {
    const id = '00000000-0000-4000-8000-000000000124';
    const trackingNumber = 'SML-2026-000124';
    const now = Date.now();
    const demo: ShipmentRecord = {
      id,
      trackingNumber,
      senderName: 'Sammy Hub Lagos',
      senderPhone: '+2348000000100',
      senderEmail: 'dispatch@sammylogistics.example',
      pickupAddress: '14 Admiralty Way, Lekki Phase 1, Lagos',
      pickupCountryCode: 'NG',
      recipientName: 'Adaeze Okafor',
      recipientPhone: '+2348000000200',
      deliveryAddress: '28 Ring Road, Ibadan',
      deliveryCountryCode: 'NG',
      packageDescription: 'Electronics & Accessories',
      weightKg: 3.5,
      serviceLevel: 'EXPRESS',
      status: 'IN_TRANSIT',
      currency: 'NGN',
      quotedAmount: 5450,
      estimatedDeliveryAt: new Date(now + 4 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      statusHistory: [
        {
          status: 'BOOKED',
          description: 'Shipment booking confirmed and label generated.',
          occurredAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
          status: 'PICKED_UP',
          description: 'Package collected from sender at Lekki Phase 1.',
          occurredAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          status: 'IN_TRANSIT',
          description: 'Driver is en route toward Ibadan delivery hub.',
          occurredAt: new Date(now - 45 * 60 * 1000).toISOString(),
        },
      ],
      lastLocation: {
        lat: 7.3775,
        lng: 3.947,
        recordedAt: new Date(now - 2 * 60 * 1000).toISOString(),
      },
    };
    this.records.set(id, demo);
    this.trackingIndex.set(trackingNumber, id);
  }

  calculateQuote(dto: CalculateQuoteDto) {
    const isInternational =
      dto.pickupCountryCode.trim().toUpperCase() !== dto.deliveryCountryCode.trim().toUpperCase() ||
      dto.serviceLevel === 'INTERNATIONAL';

    const baseFee = isInternational ? 18500 : 1500;
    const ratePerKg = isInternational ? 4200 : 650;
    const serviceMultipliers: Record<string, number> = {
      STANDARD: 1,
      EXPRESS: 1.4,
      SAME_DAY: 1.85,
      INTERNATIONAL: 1.25,
    };
    const multiplier = serviceMultipliers[dto.serviceLevel] ?? 1;
    const weightFee = Math.round(dto.weightKg * ratePerKg);
    const subtotal = baseFee + weightFee;
    const total = Math.round(subtotal * multiplier);

    const estimatedDays: Record<string, string> = {
      SAME_DAY: 'Same day (4–8 hrs)',
      EXPRESS: '1–2 business days',
      STANDARD: '2–4 business days',
      INTERNATIONAL: '4–7 business days',
    };

    return {
      currency: 'NGN',
      baseFee,
      weightFee,
      serviceSurcharge: total - subtotal,
      total,
      estimatedWindow: estimatedDays[dto.serviceLevel] ?? '2–4 business days',
    };
  }

  create(dto: CreateShipmentDto): ShipmentRecord {
    const id = randomUUID();
    const trackingNumber = `SML-${new Date().getUTCFullYear()}-${id.slice(0, 8).toUpperCase()}`;
    const quote = this.calculateQuote({
      pickupCountryCode: dto.pickupCountryCode,
      deliveryCountryCode: dto.deliveryCountryCode,
      weightKg: dto.weightKg,
      serviceLevel: dto.serviceLevel,
    });
    const createdAt = new Date().toISOString();
    const shipment: ShipmentRecord = {
      id,
      trackingNumber,
      ...dto,
      status: 'BOOKED',
      currency: quote.currency,
      quotedAmount: quote.total,
      estimatedDeliveryAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      createdAt,
      statusHistory: [
        {
          status: 'BOOKED',
          description: 'Shipment booking created and queued for dispatch.',
          occurredAt: createdAt,
        },
      ],
    };
    this.records.set(id, shipment);
    this.trackingIndex.set(trackingNumber, id);
    return shipment;
  }

  findAll(): ShipmentRecord[] {
    return Array.from(this.records.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  findOne(idOrTracking: string): ShipmentRecord {
    const direct = this.records.get(idOrTracking);
    if (direct) return direct;

    const mappedId = this.trackingIndex.get(idOrTracking.trim().toUpperCase());
    if (mappedId) {
      const shipment = this.records.get(mappedId);
      if (shipment) return shipment;
    }

    throw new NotFoundException(`Shipment "${idOrTracking}" not found`);
  }

  findByTrackingNumber(trackingNumber: string): ShipmentRecord {
    return this.findOne(trackingNumber);
  }

  updateLocation(trackingNumber: string, location: ShipmentLocation): ShipmentRecord {
    const shipment = this.findByTrackingNumber(trackingNumber);
    shipment.lastLocation = location;
    return shipment;
  }
}
