import { IsIn, IsNumber, IsString, Min } from 'class-validator';

export class CalculateQuoteDto {
  @IsString() pickupCountryCode!: string;
  @IsString() deliveryCountryCode!: string;
  @IsNumber() @Min(0.01) weightKg!: number;
  @IsIn(['STANDARD', 'EXPRESS', 'SAME_DAY', 'INTERNATIONAL']) serviceLevel!: string;
}
