import { IsArray, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreatePatternDto } from './create-pattern.dto';

export class BulkCreatePatternsDto {
  @ApiProperty({ 
    description: 'Array of patterns to create (1-100 patterns)', 
    type: [CreatePatternDto],
    minItems: 1,
    maxItems: 100,
    example: [
      {
        name: "Solid",
        description: "Plain solid color without any design"
      },
      {
        name: "Striped",
        description: "Horizontal or vertical stripes pattern"
      },
      {
        name: "Floral",
        description: "Flower and plant designs"
      }
    ]
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one pattern must be provided' })
  @ArrayMaxSize(100, { message: 'Maximum 100 patterns can be created at once' })
  @ValidateNested({ each: true })
  @Type(() => CreatePatternDto)
  patterns: CreatePatternDto[];
} 