import { IsNumber, IsPositive, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddToCartDto {
  @ApiProperty({ description: 'Product ID to add to cart' })
  @IsNumber()
  @IsPositive()
  productId: number;

  @ApiProperty({ description: 'Quantity to add', minimum: 1 })
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiPropertyOptional({ description: 'Product size (optional)' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  size?: string;

  @ApiPropertyOptional({ description: 'Product color (optional)' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  color?: string;
} 