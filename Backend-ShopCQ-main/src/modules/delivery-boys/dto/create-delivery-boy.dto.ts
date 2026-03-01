import { IsString, IsEnum, IsOptional, IsEmail, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeliveryBoyStatus } from '../entities/delivery-boy.entity';

export class CreateDeliveryBoyDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  phoneNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({ enum: DeliveryBoyStatus })
  @IsOptional()
  @IsEnum(DeliveryBoyStatus)
  currentStatus?: DeliveryBoyStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  location?: string;
} 