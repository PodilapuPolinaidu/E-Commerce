import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFabricDto {
  @ApiProperty({ description: 'Fabric name', example: 'Cotton' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Fabric description', example: 'Natural cotton fabric' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Fabric composition', example: '100% Cotton' })
  @IsString()
  @IsOptional()
  composition?: string;

  @ApiPropertyOptional({ description: 'Care instructions', example: 'Machine wash cold' })
  @IsString()
  @IsOptional()
  careInstructions?: string;

  @ApiPropertyOptional({ description: 'Whether the fabric is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
} 