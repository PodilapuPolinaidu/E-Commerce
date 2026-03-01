import { PartialType } from '@nestjs/swagger';
import { CreateCMSPageDto } from './create-cms-page.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateCMSPageDto extends PartialType(CreateCMSPageDto) {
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