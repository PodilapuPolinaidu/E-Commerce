import { ApiProperty } from '@nestjs/swagger';

export class BulkUploadDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  csvFile: Express.Multer.File;

  @ApiProperty({ type: 'string', format: 'binary', isArray: true, required: false })
  images?: Express.Multer.File[];
} 