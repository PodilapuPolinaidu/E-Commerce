import { IsArray, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreateSleeveTypeDto } from './create-sleeve-type.dto';

export class BulkCreateSleeveTypesDto {
  @ApiProperty({ 
    description: 'Array of sleeve types to create (1-100 sleeve types)', 
    type: [CreateSleeveTypeDto],
    minItems: 1,
    maxItems: 100,
    example: [
      {
        name: "Long Sleeve",
        description: "Full length sleeves covering the arms"
      },
      {
        name: "Short Sleeve",
        description: "Sleeves that end above the elbow"
      },
      {
        name: "Sleeveless",
        description: "No sleeves, armholes only"
      }
    ]
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one sleeve type must be provided' })
  @ArrayMaxSize(100, { message: 'Maximum 100 sleeve types can be created at once' })
  @ValidateNested({ each: true })
  @Type(() => CreateSleeveTypeDto)
  sleeveTypes: CreateSleeveTypeDto[];
} 