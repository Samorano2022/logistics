import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { ShipmentsService } from './shipments.service';
export declare class ShipmentsController {
    private readonly shipments;
    constructor(shipments: ShipmentsService);
    findAll(): import("./shipments.service").ShipmentRecord[];
    quote(dto: CalculateQuoteDto): {
        currency: string;
        baseFee: number;
        weightFee: number;
        serviceSurcharge: number;
        total: number;
        estimatedWindow: string;
    };
    create(dto: CreateShipmentDto): import("./shipments.service").ShipmentRecord;
    track(trackingNumber: string): import("./shipments.service").ShipmentRecord;
    findOne(id: string): import("./shipments.service").ShipmentRecord;
}
