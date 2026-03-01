import { PartialType } from '@nestjs/swagger';
import { CreateSleeveTypeDto } from './create-sleeve-type.dto';

export class UpdateSleeveTypeDto extends PartialType(CreateSleeveTypeDto) {} 