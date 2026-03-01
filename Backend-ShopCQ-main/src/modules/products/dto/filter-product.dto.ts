import { IsOptional, IsNumber, IsString, IsEnum, IsArray, Min, Max, IsBoolean, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import { ProductType, AccessoryType, Material } from '@/common/enums/product-type.enum';
import { Gender } from '@/common/enums/gender.enum';

export class FilterProductDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  categoryId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  subcategoryId?: number;

  @ApiProperty({ enum: Gender, required: false })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ required: false, description: 'Filter by fabric IDs from backend data (multi-select, comma-separated, e.g. fabricIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  fabricIds?: number[];

  @ApiProperty({ required: false, description: 'Filter by fabric ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  fabricId?: number;

  @ApiProperty({ required: false, description: 'Filter by sleeve type IDs from backend data (multi-select, comma-separated, e.g. sleeveTypeIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  sleeveTypeIds?: number[];

  @ApiProperty({ required: false, description: 'Filter by sleeve type ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sleeveTypeId?: number;

  @ApiProperty({ required: false, description: 'Filter by fit type IDs from backend data (multi-select, comma-separated, e.g. fitTypeIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  fitTypeIds?: number[];

  @ApiProperty({ required: false, description: 'Filter by fit type ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  fitTypeId?: number;

  @ApiProperty({ required: false, description: 'Filter by pattern IDs from backend data (multi-select, comma-separated, e.g. patternIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  patternIds?: number[];

  @ApiProperty({ required: false, description: 'Filter by pattern ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  patternId?: number;

  @ApiProperty({ enum: AccessoryType, required: false, description: 'Filter by accessory type IDs (multi-select, comma-separated, e.g. accessoryTypeIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  accessoryTypeIds?: number[];

  @ApiProperty({ enum: AccessoryType, required: false, description: 'Filter by accessory type ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  accessoryTypeId?: number;

  @ApiProperty({ enum: Material, required: false, description: 'Filter by material IDs (multi-select, comma-separated, e.g. materialIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  materialIds?: number[];

  @ApiProperty({ enum: Material, required: false, description: 'Filter by material ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  materialId?: number;

  @ApiProperty({ required: false, description: 'Filter by size IDs from backend data (comma-separated, e.g. sizeIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  sizeIds?: number[];

  @ApiProperty({ required: false, description: 'Filter by size ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sizeId?: number;

  @ApiProperty({ required: false, description: 'Filter by color IDs from backend data (comma-separated, e.g. colorIds=1,2,3)' })
  @IsOptional()
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map(v => parseInt(v, 10));
    }
    if (typeof value === 'string') {
      return value.split(',').map(s => parseInt(s.trim(), 10));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  colorIds?: number[];

  @ApiProperty({ required: false, description: 'Filter by color ID (single value, for backward compatibility)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  colorId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({ enum: ProductType, required: false })
  @IsOptional()
  @IsEnum(ProductType)
  productType?: ProductType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  brand?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({ enum: ['active', 'inactive', 'all'], required: false, description: 'Filter by product status. Use "all" to get all products regardless of status.' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(200)
  @Type(() => Number)
  limit?: number = 50;
} 