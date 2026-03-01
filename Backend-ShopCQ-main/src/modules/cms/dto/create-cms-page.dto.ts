import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CMSPageType } from '../entities/cms-page.entity';

export class CreateCMSPageDto {
  @ApiProperty({ description: 'Page title', example: 'About Us' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Page slug (URL-friendly)', example: 'about-us' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({ description: 'Page content (HTML supported)', example: '<h1>About Our Company</h1><p>We are a leading e-commerce platform...</p>' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ description: 'Page type', enum: CMSPageType, example: CMSPageType.ABOUT_US })
  @IsEnum(CMSPageType)
  type: CMSPageType;

  @ApiPropertyOptional({ description: 'Meta title for SEO', example: 'About Us - Our Company' })
  @IsString()
  @IsOptional()
  metaTitle?: string;

  @ApiPropertyOptional({ description: 'Meta description for SEO', example: 'Learn more about our company and mission' })
  @IsString()
  @IsOptional()
  metaDescription?: string;

  @ApiPropertyOptional({ description: 'Meta keywords for SEO', example: 'about, company, mission, values' })
  @IsString()
  @IsOptional()
  metaKeywords?: string;

  @ApiPropertyOptional({ description: 'Page excerpt/summary', example: 'Learn about our company history and mission' })
  @IsString()
  @IsOptional()
  excerpt?: string;

  @ApiPropertyOptional({ description: 'Featured image URL', example: '/images/about-us.jpg' })
  @IsString()
  @IsOptional()
  featuredImage?: string;

  @ApiPropertyOptional({ description: 'Whether the page is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Sort order for display', default: 0 })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;

  @ApiPropertyOptional({ description: 'Contact phone number', example: '+1-234-567-8901' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ description: 'Contact email address', example: 'support@example.com' })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Contact address', example: '123 Main St, City, Country' })
  @IsString()
  @IsOptional()
  address?: string;
} 