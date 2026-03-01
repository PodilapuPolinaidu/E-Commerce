import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DeliveryBoyStatus } from '../entities/delivery-boy.entity';

export class UpdateStatusDto {
  @ApiProperty({ enum: DeliveryBoyStatus })
  @IsEnum(DeliveryBoyStatus)
  status: DeliveryBoyStatus;
} 