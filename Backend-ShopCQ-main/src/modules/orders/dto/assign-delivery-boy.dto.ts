import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignDeliveryBoyDto {
  @ApiProperty()
  @IsNumber()
  deliveryBoyId: number;
} 