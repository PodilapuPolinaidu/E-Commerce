import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '@/common/enums/gender.enum';

export class CreateSubcategoryDto {
  @ApiProperty({ example: 'T-Shirts' })
  @IsString()
  name: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  categoryId: number;

  @ApiProperty({ enum: Gender, example: Gender.UNISEX })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 'All t-shirts', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
} 