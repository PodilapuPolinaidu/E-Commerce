import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ProductImageUploadService } from './services/product-image-upload.service';
import { CsvUploadService } from './services/csv-upload.service';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { Category } from '@/modules/categories/entities/category.entity';
import { Subcategory } from '@/modules/categories/entities/subcategory.entity';
import { BackendDataModule } from '@/modules/backend-data/backend-data.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductImage, Category, Subcategory]),
    ConfigModule,
    BackendDataModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductImageUploadService, CsvUploadService],
  exports: [ProductsService, ProductImageUploadService],
})
export class ProductsModule {} 