import { PartialType } from '@nestjs/swagger';
import { CreateFitTypeDto } from './create-fit-type.dto';

export class UpdateFitTypeDto extends PartialType(CreateFitTypeDto) {} 