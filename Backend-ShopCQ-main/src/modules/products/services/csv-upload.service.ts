import { Injectable, BadRequestException } from '@nestjs/common';
import * as csv from 'csv-parser';
import { Readable } from 'stream';
import { ProductType, Gender, AccessoryType, Material } from '@/common/enums/product-type.enum';

export interface CsvProductData {
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  categoryId: number;
  subcategoryId?: number;
  productType: ProductType;
  gender: Gender;
  fabricId?: number;
  sizeIds?: string;
  colorIds?: string;
  sleeveTypeId?: number;
  fitTypeId?: number;
  patternId?: number;
  accessoryType?: AccessoryType;
  material?: Material;
  accessoryColor?: string;
  warrantyPeriod?: string;
  sizeDetails?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
  sku?: string;
  brand?: string;
}

@Injectable()
export class CsvUploadService {
  async parseCsvFile(file: Express.Multer.File): Promise<CsvProductData[]> {
    if (!file) {
      throw new BadRequestException('No CSV file uploaded');
    }

    if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
      throw new BadRequestException('Invalid file type. Only CSV files are allowed.');
    }

    return new Promise((resolve, reject) => {
      const results: CsvProductData[] = [];
      const stream = Readable.from(file.buffer);

      stream
        .pipe(csv())
        .on('data', (data) => {
          // Transform CSV data to match our DTO structure
          const productData: CsvProductData = {
            name: data.name,
            description: data.description,
            price: parseFloat(data.price),
            stock: parseInt(data.stock),
            categoryId: parseInt(data.categoryId),
            productType: data.productType as ProductType,
            gender: data.gender as Gender,
          };

          // Optional fields
          if (data.discountPrice) {
            productData.discountPrice = parseFloat(data.discountPrice);
          }
          if (data.subcategoryId) {
            productData.subcategoryId = parseInt(data.subcategoryId);
          }
          if (data.fabricId) {
            productData.fabricId = parseInt(data.fabricId);
          }
          if (data.sizeIds) {
            productData.sizeIds = data.sizeIds;
          }
          if (data.colorIds) {
            productData.colorIds = data.colorIds;
          }
          if (data.sleeveTypeId) {
            productData.sleeveTypeId = parseInt(data.sleeveTypeId);
          }
          if (data.fitTypeId) {
            productData.fitTypeId = parseInt(data.fitTypeId);
          }
          if (data.patternId) {
            productData.patternId = parseInt(data.patternId);
          }
          if (data.accessoryType) {
            productData.accessoryType = data.accessoryType as AccessoryType;
          }
          if (data.material) {
            productData.material = data.material as Material;
          }
          if (data.accessoryColor) {
            productData.accessoryColor = data.accessoryColor;
          }
          if (data.warrantyPeriod) {
            productData.warrantyPeriod = data.warrantyPeriod;
          }
          if (data.sizeDetails) {
            productData.sizeDetails = data.sizeDetails;
          }
          if (data.isActive !== undefined) {
            productData.isActive = data.isActive.toLowerCase() === 'true';
          }
          if (data.isFeatured !== undefined) {
            productData.isFeatured = data.isFeatured.toLowerCase() === 'true';
          }
          if (data.sortOrder) {
            productData.sortOrder = parseInt(data.sortOrder);
          }
          if (data.metaTitle) {
            productData.metaTitle = data.metaTitle;
          }
          if (data.metaDescription) {
            productData.metaDescription = data.metaDescription;
          }
          if (data.sku) {
            productData.sku = data.sku;
          }
          if (data.brand) {
            productData.brand = data.brand;
          }

          results.push(productData);
        })
        .on('end', () => {
          resolve(results);
        })
        .on('error', (error) => {
          reject(new BadRequestException(`Error parsing CSV: ${error.message}`));
        });
    });
  }

  validateCsvData(data: CsvProductData[]): { valid: CsvProductData[]; errors: string[] } {
    const valid: CsvProductData[] = [];
    const errors: string[] = [];

    data.forEach((row, index) => {
      const rowNumber = index + 2; // +2 because CSV has header and arrays are 0-indexed

      if (!row.name || row.name.trim() === '') {
        errors.push(`Row ${rowNumber}: Name is required`);
        return;
      }

      if (!row.description || row.description.trim() === '') {
        errors.push(`Row ${rowNumber}: Description is required`);
        return;
      }

      if (isNaN(row.price) || row.price < 0) {
        errors.push(`Row ${rowNumber}: Invalid price`);
        return;
      }

      if (isNaN(row.stock) || row.stock < 0) {
        errors.push(`Row ${rowNumber}: Invalid stock`);
        return;
      }

      if (isNaN(row.categoryId) || row.categoryId <= 0) {
        errors.push(`Row ${rowNumber}: Invalid category ID`);
        return;
      }

      if (!Object.values(ProductType).includes(row.productType)) {
        errors.push(`Row ${rowNumber}: Invalid product type`);
        return;
      }

      // Gender is required for all products
      if (!row.gender) {
        errors.push(`Row ${rowNumber}: Gender is required`);
        return;
      }

      // Validate product type specific requirements
      if (row.productType === ProductType.CLOTHING) {
        if (!row.fabricId) {
          errors.push(`Row ${rowNumber}: Fabric ID is required for clothing products`);
          return;
        }
        if (!row.sizeIds || row.sizeIds.trim() === '') {
          errors.push(`Row ${rowNumber}: Size IDs are required for clothing products`);
          return;
        }
        if (!row.colorIds || row.colorIds.trim() === '') {
          errors.push(`Row ${rowNumber}: Color IDs are required for clothing products`);
          return;
        }
      } else if (row.productType === ProductType.ACCESSORY) {
        if (!row.accessoryType) {
          errors.push(`Row ${rowNumber}: Accessory type is required for accessory products`);
          return;
        }
        if (!row.material) {
          errors.push(`Row ${rowNumber}: Material is required for accessory products`);
          return;
        }
      }

      valid.push(row);
    });

    return { valid, errors };
  }
} 