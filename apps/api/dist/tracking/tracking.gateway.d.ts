import { Server, Socket } from 'socket.io';
export declare class TrackingGateway {
    server: Server;
    subscribeLegacy(payload: {
        trackingNumber: string;
    }, client: Socket): {
        event: string;
        data: {
            message: string;
            trackingNumber?: undefined;
        };
    } | {
        event: string;
        data: {
            trackingNumber: string;
            message?: undefined;
        };
    };
    subscribe(payload: {
        trackingNumber: string;
    }, client: Socket): {
        event: string;
        data: {
            message: string;
            trackingNumber?: undefined;
        };
    } | {
        event: string;
        data: {
            trackingNumber: string;
            message?: undefined;
        };
    };
    unsubscribe(payload: {
        trackingNumber: string;
    }, client: Socket): {
        event: string;
        data: {
            trackingNumber: string;
        };
    } | undefined;
    private handleSubscribe;
    publishLocation(trackingNumber: string, location: {
        lat: number;
        lng: number;
        recordedAt: string;
    }): void;
}
