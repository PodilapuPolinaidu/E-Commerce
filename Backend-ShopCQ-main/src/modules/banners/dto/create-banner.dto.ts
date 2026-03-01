import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsUrl,
  IsDateString,
  Min,
  Max,
  IsNotEmpty,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BannerType, BannerStatus, BannerPosition } from '@/common/enums/banner-type.enum';

export class CreateBannerDto {
  @ApiProperty({ description: 'Banner title' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiPropertyOptional({ description: 'Banner description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Main banner image URL' })
  @IsUrl()
  @MaxLength(500)
  imageUrl: string;

  @ApiPropertyOptional({ description: 'Mobile banner image URL' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  mobileImageUrl?: string;

  @ApiPropertyOptional({ description: 'Link URL for the banner' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  linkUrl?: string;

  @ApiProperty({ description: 'Banner type', enum: BannerType })
  @IsEnum(BannerType)
  type: BannerType = BannerType.HERO;

  @ApiProperty({ description: 'Banner status', enum: BannerStatus })
  @IsEnum(BannerStatus)
  status: BannerStatus = BannerStatus.ACTIVE;

  @ApiProperty({ description: 'Banner position', enum: BannerPosition })
  @IsEnum(BannerPosition)
  position: BannerPosition = BannerPosition.TOP;

  @ApiPropertyOptional({ description: 'Sort order for display' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999)
  @Type(() => Number)
  sortOrder?: number = 0;

  @ApiPropertyOptional({ description: 'Whether banner is active' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  isActive?: boolean = true;

  @ApiPropertyOptional({ description: 'Category ID for category-specific banners' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  categoryId?: number;

  @ApiPropertyOptional({ 
    description: 'Start date for scheduled banners (ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ)',
    example: '2024-01-01T00:00:00.000Z'
  })
  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.startDate !== undefined && o.startDate !== null && o.startDate !== '')
  startDate?: string;

  @ApiPropertyOptional({ 
    description: 'End date for time-limited banners (ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ)',
    example: '2024-12-31T23:59:59.999Z'
  })
  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.endDate !== undefined && o.endDate !== null && o.endDate !== '')
  endDate?: string;

  @ApiPropertyOptional({ description: 'Button text for call-to-action' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  buttonText?: string;

  @ApiPropertyOptional({ description: 'Button color (hex code)' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  buttonColor?: string;

  @ApiPropertyOptional({ description: 'Alt text for image accessibility' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  altText?: string;

  @ApiPropertyOptional({ description: 'Meta title for SEO' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  metaTitle?: string;

  @ApiPropertyOptional({ description: 'Meta description for SEO' })
  @IsOptional()
  @IsString()
  metaDescription?: string;
} 