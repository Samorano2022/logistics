import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';

export type ServiceLevel = 'STANDARD' | 'EXPRESS' | 'SAME_DAY' | 'INTERNATIONAL';

export interface ShipmentStatusEvent {
  status: string;
  description: string;
  occurredAt: string;
}

export interface TrackingLocation {
  lat: number;
  lng: number;
  recordedAt: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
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
  serviceLevel: ServiceLevel;
  status: string;
  currency: string;
  quotedAmount: number;
  estimatedDeliveryAt: string;
  createdAt: string;
  statusHistory?: ShipmentStatusEvent[];
  lastLocation?: TrackingLocation;
}

export interface QuoteRequest {
  pickupCountryCode: string;
  deliveryCountryCode: string;
  weightKg: number;
  serviceLevel: ServiceLevel;
}

export interface QuoteResponse {
  currency: string;
  baseFee: number;
  weightFee: number;
  serviceSurcharge: number;
  total: number;
  estimatedWindow: string;
}

export interface CreateShipmentPayload {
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
  serviceLevel: ServiceLevel;
}

@Injectable({ providedIn: 'root' })
export class ShipmentsService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = '/api/v1/shipments';

  calculateQuote(payload: QuoteRequest): Observable<QuoteResponse> {
    return this.http.post<QuoteResponse>(`${this.apiBase}/quote`, payload);
  }

  createShipment(payload: CreateShipmentPayload): Observable<Shipment> {
    return this.http.post<Shipment>(this.apiBase, payload);
  }

  trackByNumber(trackingNumber: string): Observable<Shipment> {
    const encoded = encodeURIComponent(trackingNumber.trim().toUpperCase());
    return this.http.get<Shipment>(`${this.apiBase}/track/${encoded}`);
  }

  listShipments(): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(this.apiBase);
  }

  watchTrackingLocation(
    trackingNumber: string,
    onStatusChange?: (connected: boolean) => void,
  ): Observable<TrackingLocation> {
    return new Observable<TrackingLocation>(subscriber => {
      const normalized = trackingNumber.trim().toUpperCase();
      const socket: Socket = io('/tracking', {
        path: '/socket.io',
        transports: ['websocket', 'polling'],
      });

      const handleConnect = () => {
        onStatusChange?.(true);
        socket.emit('tracking:subscribe', { trackingNumber: normalized });
      };

      const handleDisconnect = () => {
        onStatusChange?.(false);
      };

      const handleLocation = (location: TrackingLocation) => {
        subscriber.next(location);
      };

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
      socket.on('tracking:location', handleLocation);
      socket.on('shipment.location.updated', handleLocation);

      return () => {
        if (socket.connected) {
          socket.emit('tracking:unsubscribe', { trackingNumber: normalized });
        }
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        socket.off('tracking:location', handleLocation);
        socket.off('shipment.location.updated', handleLocation);
        socket.disconnect();
      };
    });
  }
}
