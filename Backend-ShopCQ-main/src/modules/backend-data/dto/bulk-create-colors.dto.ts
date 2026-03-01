import { IsArray, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreateColorDto } from './create-color.dto';

export class BulkCreateColorsDto {
  @ApiProperty({ 
    description: 'Array of colors to create (1-100 colors)', 
    type: [CreateColorDto],
    minItems: 1,
    maxItems: 100,
    example: [
      {
        name: "Red",
        hexCode: "#FF0000",
        description: "Bright red color"
      },
      {
        name: "Blue",
        hexCode: "#0000FF",
        description: "Pure blue color"
      },
      {
        name: "Green",
        hexCode: "#00FF00",
        description: "Bright green color"
      }
    ]
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one color must be provided' })
  @ArrayMaxSize(100, { message: 'Maximum 100 colors can be created at once' })
  @ValidateNested({ each: true })
  @Type(() => CreateColorDto)
  colors: CreateColorDto[];
} 