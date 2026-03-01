import { PartialType } from '@nestjs/swagger';
import { CreateDeliveryBoyDto } from './create-delivery-boy.dto';

export class UpdateDeliveryBoyDto extends PartialType(CreateDeliveryBoyDto) {} 