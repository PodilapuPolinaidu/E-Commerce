import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeliveryLoginDto {
  @ApiProperty()
  @IsString()
  phoneNumber: string;

  @ApiProperty()
  @IsString()
  password: string;
} 