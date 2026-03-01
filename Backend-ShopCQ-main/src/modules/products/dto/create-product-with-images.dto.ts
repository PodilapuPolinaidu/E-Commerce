import { ApiProperty } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

export class CreateProductWithImagesDto extends CreateProductDto {
  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    description: 'Product images (JPG, PNG, WEBP, max 5MB each)',
  })
  images: Express.Multer.File[];
} 