import { IsEmail, IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateShipmentDto {
  @IsString() senderName!: string;
  @IsString() senderPhone!: string;
  @IsOptional() @IsEmail() senderEmail?: string;
  @IsString() pickupAddress!: string;
  @IsString() pickupCountryCode!: string;
  @IsString() recipientName!: string;
  @IsString() recipientPhone!: string;
  @IsString() deliveryAddress!: string;
  @IsString() deliveryCountryCode!: string;
  @IsString() packageDescription!: string;
  @IsNumber() @Min(0.01) weightKg!: number;
  @IsIn(['STANDARD', 'EXPRESS', 'SAME_DAY', 'INTERNATIONAL']) serviceLevel!: string;
}
