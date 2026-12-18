import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/tracking',
  cors: {
    origin: process.env.WEB_ORIGIN?.split(',') ?? true,
    credentials: true,
  },
})
export class TrackingGateway {
  @WebSocketServer() server!: Server;

  @SubscribeMessage('tracking.subscribe')
  subscribeLegacy(
    @MessageBody() payload: { trackingNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    return this.handleSubscribe(payload, client);
  }

  @SubscribeMessage('tracking:subscribe')
  subscribe(
    @MessageBody() payload: { trackingNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    return this.handleSubscribe(payload, client);
  }

  @SubscribeMessage('tracking:unsubscribe')
  unsubscribe(
    @MessageBody() payload: { trackingNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    const trackingNumber = payload?.trackingNumber?.trim().toUpperCase();
    if (!trackingNumber) return;
    client.leave(`shipment:${trackingNumber}`);
    return { event: 'tracking:unsubscribed', data: { trackingNumber } };
  }

  private handleSubscribe(payload: { trackingNumber: string }, client: Socket) {
    const trackingNumber = payload?.trackingNumber?.trim().toUpperCase();
    if (!trackingNumber) {
      return { event: 'tracking:error', data: { message: 'trackingNumber is required' } };
    }
    // Production: authorize access against authenticated user / shipment ownership before joining room.
    client.join(`shipment:${trackingNumber}`);
    return { event: 'tracking.subscribed', data: { trackingNumber } };
  }

  publishLocation(
    trackingNumber: string,
    location: { lat: number; lng: number; recordedAt: string },
  ) {
    const room = `shipment:${trackingNumber.trim().toUpperCase()}`;
    this.server.to(room).emit('shipment.location.updated', location);
    this.server.to(room).emit('tracking:location', location);
  }
}
