import { IsString, IsNumber, Min, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ValidateCouponDto {
  @ApiProperty({ description: 'Coupon code to validate', example: 'SAVE20' })
  @IsString()
  code: string;

  @ApiProperty({ description: 'Order amount for validation', example: 100 })
  @IsNumber()
  @Min(0)
  orderAmount: number;

  @ApiPropertyOptional({ description: 'User ID for first-time user validation' })
  @IsOptional()
  @IsNumber()
  userId?: number;
} 