import { IsArray, ValidateNested, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreateFitTypeDto } from './create-fit-type.dto';

export class BulkCreateFitTypesDto {
  @ApiProperty({ 
    description: 'Array of fit types to create (1-100 fit types)', 
    type: [CreateFitTypeDto],
    minItems: 1,
    maxItems: 100,
    example: [
      {
        name: "Regular Fit",
        description: "Standard regular fit for comfortable wear"
      },
      {
        name: "Slim Fit",
        description: "Tight fitting style for modern look"
      },
      {
        name: "Loose Fit",
        description: "Comfortable loose fitting style"
      }
    ]
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one fit type must be provided' })
  @ArrayMaxSize(100, { message: 'Maximum 100 fit types can be created at once' })
  @ValidateNested({ each: true })
  @Type(() => CreateFitTypeDto)
  fitTypes: CreateFitTypeDto[];
} 