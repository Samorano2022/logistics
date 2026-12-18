import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { ShipmentsService } from './shipments.service';

@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipments: ShipmentsService) {}

  @Get()
  findAll() {
    return this.shipments.findAll();
  }

  @Post('quote')
  quote(@Body() dto: CalculateQuoteDto) {
    return this.shipments.calculateQuote(dto);
  }

  @Post()
  create(@Body() dto: CreateShipmentDto) {
    return this.shipments.create(dto);
  }

  @Get('track/:trackingNumber')
  track(@Param('trackingNumber') trackingNumber: string) {
    return this.shipments.findByTrackingNumber(trackingNumber);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shipments.findOne(id);
  }
}
