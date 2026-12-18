import { Module } from '@nestjs/common';
import { ShipmentsModule } from './shipments/shipments.module';
import { TrackingModule } from './tracking/tracking.module';

@Module({
  imports: [ShipmentsModule, TrackingModule],
})
export class AppModule {}
