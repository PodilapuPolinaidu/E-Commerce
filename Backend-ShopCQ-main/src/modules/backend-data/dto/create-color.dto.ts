import { IsString, IsNotEmpty, IsOptional, Matches, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateColorDto {
  @ApiProperty({ 
    description: 'Color name (must be unique)', 
    example: 'Navy Blue',
    minLength: 1,
    maxLength: 100
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ 
    description: 'Hexadecimal color code (6-digit format starting with #)', 
    example: '#000080',
    pattern: '^#[0-9A-Fa-f]{6}$'
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'Hex code must be a valid 6-digit hexadecimal color code starting with #' })
  hexCode: string;

  @ApiPropertyOptional({ 
    description: 'Optional color description', 
    example: 'Deep navy blue color for formal wear',
    maxLength: 500
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ 
    description: 'Whether the color is active (default: true)', 
    default: true,
    example: true
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
} 