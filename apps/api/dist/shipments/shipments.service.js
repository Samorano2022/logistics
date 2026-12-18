"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShipmentsService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
let ShipmentsService = class ShipmentsService {
    records = new Map();
    trackingIndex = new Map();
    constructor() {
        this.seedDemoShipment();
    }
    seedDemoShipment() {
        const id = '00000000-0000-4000-8000-000000000124';
        const trackingNumber = 'SML-2026-000124';
        const now = Date.now();
        const demo = {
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
    calculateQuote(dto) {
        const isInternational = dto.pickupCountryCode.trim().toUpperCase() !== dto.deliveryCountryCode.trim().toUpperCase() ||
            dto.serviceLevel === 'INTERNATIONAL';
        const baseFee = isInternational ? 18500 : 1500;
        const ratePerKg = isInternational ? 4200 : 650;
        const serviceMultipliers = {
            STANDARD: 1,
            EXPRESS: 1.4,
            SAME_DAY: 1.85,
            INTERNATIONAL: 1.25,
        };
        const multiplier = serviceMultipliers[dto.serviceLevel] ?? 1;
        const weightFee = Math.round(dto.weightKg * ratePerKg);
        const subtotal = baseFee + weightFee;
        const total = Math.round(subtotal * multiplier);
        const estimatedDays = {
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
    create(dto) {
        const id = (0, node_crypto_1.randomUUID)();
        const trackingNumber = `SML-${new Date().getUTCFullYear()}-${id.slice(0, 8).toUpperCase()}`;
        const quote = this.calculateQuote({
            pickupCountryCode: dto.pickupCountryCode,
            deliveryCountryCode: dto.deliveryCountryCode,
            weightKg: dto.weightKg,
            serviceLevel: dto.serviceLevel,
        });
        const createdAt = new Date().toISOString();
        const shipment = {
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
    findAll() {
        return Array.from(this.records.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    findOne(idOrTracking) {
        const direct = this.records.get(idOrTracking);
        if (direct)
            return direct;
        const mappedId = this.trackingIndex.get(idOrTracking.trim().toUpperCase());
        if (mappedId) {
            const shipment = this.records.get(mappedId);
            if (shipment)
                return shipment;
        }
        throw new common_1.NotFoundException(`Shipment "${idOrTracking}" not found`);
    }
    findByTrackingNumber(trackingNumber) {
        return this.findOne(trackingNumber);
    }
    updateLocation(trackingNumber, location) {
        const shipment = this.findByTrackingNumber(trackingNumber);
        shipment.lastLocation = location;
        return shipment;
    }
};
exports.ShipmentsService = ShipmentsService;
exports.ShipmentsService = ShipmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], ShipmentsService);
//# sourceMappingURL=shipments.service.js.map