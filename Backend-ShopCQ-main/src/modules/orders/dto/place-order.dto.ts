import { IsNumber, IsOptional, IsString, IsArray, ValidateNested, IsEnum, IsPositive, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentStatus } from '@/common/enums/payment-status.enum';

export class OrderItemDto {
  @ApiProperty({ description: 'Product ID' })
  @IsNumber()
  @IsPositive()
  productId: number;

  @ApiProperty({ description: 'Quantity to order' })
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiPropertyOptional({ description: 'Product size' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  size?: string;

  @ApiPropertyOptional({ description: 'Product color' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  color?: string;
}

export class PlaceOrderDto {
  @ApiProperty({ description: 'Shipping address ID' })
  @IsNumber()
  addressId: number;

  @ApiProperty({ description: 'Order items from cart', type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiPropertyOptional({ description: 'Coupon ID for discount' })
  @IsOptional()
  @IsNumber()
  couponId?: number;

  @ApiPropertyOptional({ description: 'Payment method' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  paymentMethod?: string;

  @ApiPropertyOptional({ description: 'Payment provider' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  paymentProvider?: string;

  @ApiPropertyOptional({ description: 'Order notes' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @ApiPropertyOptional({ description: 'Payment status', enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;
} 