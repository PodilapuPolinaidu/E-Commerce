import { IsString, IsNumber, IsOptional, IsEnum, IsBoolean, IsDateString, Min, MaxLength, IsPositive } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CouponType } from '@/common/enums/coupon-type.enum';

export class CreateCouponDto {
  @ApiProperty({ description: 'Unique coupon code', example: 'SAVE20' })
  @IsString()
  @MaxLength(50)
  code: string;

  @ApiProperty({ description: 'Coupon name', example: '20% Off All Items' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ description: 'Coupon description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Coupon type', enum: CouponType })
  @IsEnum(CouponType)
  type: CouponType;

  @ApiProperty({ description: 'Discount value (percentage or flat amount)', example: 20 })
  @IsNumber()
  @IsPositive()
  value: number;

  @ApiPropertyOptional({ description: 'Minimum order amount required', example: 50 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minOrderAmount?: number;

  @ApiPropertyOptional({ description: 'Maximum discount amount (for percentage coupons)', example: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxDiscountAmount?: number;

  @ApiProperty({ description: 'Total usage limit', example: 100 })
  @IsNumber()
  @IsPositive()
  usageLimit: number;

  @ApiPropertyOptional({ description: 'Valid from date (ISO string)' })
  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @ApiPropertyOptional({ description: 'Valid until date (ISO string)' })
  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @ApiPropertyOptional({ description: 'Is coupon active', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'First time users only', default: false })
  @IsOptional()
  @IsBoolean()
  isFirstTimeOnly?: boolean;
} 