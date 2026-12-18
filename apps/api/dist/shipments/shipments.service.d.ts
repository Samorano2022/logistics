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
export declare class ShipmentsService {
    private readonly records;
    private readonly trackingIndex;
    constructor();
    private seedDemoShipment;
    calculateQuote(dto: CalculateQuoteDto): {
        currency: string;
        baseFee: number;
        weightFee: number;
        serviceSurcharge: number;
        total: number;
        estimatedWindow: string;
    };
    create(dto: CreateShipmentDto): ShipmentRecord;
    findAll(): ShipmentRecord[];
    findOne(idOrTracking: string): ShipmentRecord;
    findByTrackingNumber(trackingNumber: string): ShipmentRecord;
    updateLocation(trackingNumber: string, location: ShipmentLocation): ShipmentRecord;
}
