import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFitTypeDto {
  @ApiProperty({ description: 'Fit type name', example: 'Regular Fit' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Fit type description', example: 'Standard regular fit for comfortable wear' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Whether the fit type is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
} 