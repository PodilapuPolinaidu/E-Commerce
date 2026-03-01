import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSleeveTypeDto {
  @ApiProperty({ description: 'Sleeve type name', example: 'Long Sleeve' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Sleeve type description', example: 'Full length sleeves covering the arms' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Whether the sleeve type is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
} 