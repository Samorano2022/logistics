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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
let TrackingGateway = class TrackingGateway {
    server;
    subscribeLegacy(payload, client) {
        return this.handleSubscribe(payload, client);
    }
    subscribe(payload, client) {
        return this.handleSubscribe(payload, client);
    }
    unsubscribe(payload, client) {
        const trackingNumber = payload?.trackingNumber?.trim().toUpperCase();
        if (!trackingNumber)
            return;
        client.leave(`shipment:${trackingNumber}`);
        return { event: 'tracking:unsubscribed', data: { trackingNumber } };
    }
    handleSubscribe(payload, client) {
        const trackingNumber = payload?.trackingNumber?.trim().toUpperCase();
        if (!trackingNumber) {
            return { event: 'tracking:error', data: { message: 'trackingNumber is required' } };
        }
        client.join(`shipment:${trackingNumber}`);
        return { event: 'tracking.subscribed', data: { trackingNumber } };
    }
    publishLocation(trackingNumber, location) {
        const room = `shipment:${trackingNumber.trim().toUpperCase()}`;
        this.server.to(room).emit('shipment.location.updated', location);
        this.server.to(room).emit('tracking:location', location);
    }
};
exports.TrackingGateway = TrackingGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], TrackingGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('tracking.subscribe'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], TrackingGateway.prototype, "subscribeLegacy", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('tracking:subscribe'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], TrackingGateway.prototype, "subscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('tracking:unsubscribe'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], TrackingGateway.prototype, "unsubscribe", null);
exports.TrackingGateway = TrackingGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/tracking',
        cors: {
            origin: process.env.WEB_ORIGIN?.split(',') ?? true,
            credentials: true,
        },
    })
], TrackingGateway);
//# sourceMappingURL=tracking.gateway.js.map