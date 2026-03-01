import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsArray,
  Min,
  Max,
  IsNotEmpty,
  ValidateIf,
  IsBoolean,
  ArrayMinSize,
  ArrayMaxSize,
  IsInt,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ProductType,
  Gender,
  ProductStatus,
} from '@/common/enums/product-type.enum';

export class CreateProductWithBackendDataDto {
  @ApiProperty({ description: 'Product name/title' })
  @IsString()
  @IsNotEmpty()
  productName: string;

  @ApiPropertyOptional({ description: 'Product description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Product price' })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @ApiPropertyOptional({ description: 'Discount price' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  discountPrice?: number;

  @ApiProperty({ description: 'Available stock quantity' })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stockQuantity: number;

  @ApiProperty({ description: 'Product status' })
  @IsEnum(ProductStatus)
  status: ProductStatus = ProductStatus.ACTIVE;

  @ApiProperty({ description: 'Category ID' })
  @IsNumber()
  @Type(() => Number)
  categoryId: number;

  @ApiPropertyOptional({ description: 'Subcategory ID' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  subCategoryId?: number;

  @ApiProperty({ description: 'Product type', enum: ProductType })
  @IsEnum(ProductType)
  productType: ProductType;

  @ApiProperty({ description: 'Gender', enum: Gender })
  @IsEnum(Gender)
  gender: Gender;

  // Clothing-specific fields using backend data IDs
  @ApiPropertyOptional({ description: 'Fabric ID from backend data' })
  @ValidateIf((o) => o.productType === ProductType.CLOTHING)
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  fabricId?: number;

  @ApiPropertyOptional({ description: 'Size IDs from backend data', isArray: true })
  @ValidateIf((o) => o.productType === ProductType.CLOTHING)
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one size is required for clothing' })
  @ArrayMaxSize(10)
  @IsInt({ each: true })
  @Type(() => Number)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim()));
    }
    return value;
  })
  sizeIds?: number[];

  @ApiPropertyOptional({ description: 'Color IDs from backend data', isArray: true })
  @ValidateIf((o) => o.productType === ProductType.CLOTHING)
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one color is required for clothing' })
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  @Type(() => Number)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(c => parseInt(c.trim()));
    }
    return value;
  })
  colorIds?: number[];

  @ApiPropertyOptional({ description: 'Sleeve type ID from backend data' })
  @ValidateIf((o) => o.productType === ProductType.CLOTHING)
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  sleeveTypeId?: number;

  @ApiPropertyOptional({ description: 'Fit type ID from backend data' })
  @ValidateIf((o) => o.productType === ProductType.CLOTHING)
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  fitTypeId?: number;

  @ApiPropertyOptional({ description: 'Pattern ID from backend data' })
  @ValidateIf((o) => o.productType === ProductType.CLOTHING)
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  patternId?: number;

  // Accessory-specific fields using backend data IDs
  @ApiPropertyOptional({ description: 'Accessory type ID from backend data' })
  @ValidateIf((o) => o.productType === ProductType.ACCESSORY)
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  accessoryTypeId?: number;

  @ApiPropertyOptional({ description: 'Material type', enum: ['leather', 'metal', 'plastic', 'fabric'] })
  @ValidateIf((o) => o.productType === ProductType.ACCESSORY)
  @IsOptional()
  @IsString()
  material?: string;

  @ApiPropertyOptional({ description: 'Accessory color' })
  @ValidateIf((o) => o.productType === ProductType.ACCESSORY)
  @IsString()
  accessoryColor?: string;

  @ApiPropertyOptional({ description: 'Warranty period' })
  @ValidateIf((o) => o.productType === ProductType.ACCESSORY)
  @IsString()
  warrantyPeriod?: string;

  @ApiPropertyOptional({ description: 'Size details for accessories' })
  @ValidateIf((o) => o.productType === ProductType.ACCESSORY)
  @IsString()
  sizeDetails?: string;

  // Additional fields
  @ApiPropertyOptional({ description: 'Featured product flag' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  isFeatured?: boolean;

  @ApiPropertyOptional({ description: 'Sort order' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sortOrder?: number;

  @ApiPropertyOptional({ description: 'Meta title for SEO' })
  @IsOptional()
  @IsString()
  metaTitle?: string;

  @ApiPropertyOptional({ description: 'Meta description for SEO' })
  @IsOptional()
  @IsString()
  metaDescription?: string;

  @ApiPropertyOptional({ description: 'SKU code' })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiPropertyOptional({ description: 'Brand name' })
  @IsOptional()
  @IsString()
  brand?: string;
} 