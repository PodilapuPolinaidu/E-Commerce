import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAccessoryTypeDto {
  @ApiProperty({ description: 'Accessory type name', example: 'Necklace' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Accessory type description', example: 'Jewelry worn around the neck' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Whether the accessory type is active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
} 