import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePatternDto {
  @ApiProperty({ description: 'Pattern name', example: 'Solid' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Pattern description', example: 'Plain solid color without any design' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Whether the pattern is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
} 