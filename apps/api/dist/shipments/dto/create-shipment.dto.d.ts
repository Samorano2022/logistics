export declare class CreateShipmentDto {
    senderName: string;
    senderPhone: string;
    senderEmail?: string;
    pickupAddress: string;
    pickupCountryCode: string;
    recipientName: string;
    recipientPhone: string;
    deliveryAddress: string;
    deliveryCountryCode: string;
    packageDescription: string;
    weightKg: number;
    serviceLevel: string;
}
