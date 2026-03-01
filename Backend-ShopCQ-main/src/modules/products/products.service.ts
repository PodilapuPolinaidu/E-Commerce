import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, In } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { Category } from '@/modules/categories/entities/category.entity';
import { Subcategory } from '@/modules/categories/entities/subcategory.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { ProductImageUploadService } from './services/product-image-upload.service';
import { CsvUploadService, CsvProductData } from './services/csv-upload.service';
import { ProductType, ProductStatus } from '@/common/enums/product-type.enum';
import { BackendDataService } from '@/modules/backend-data/backend-data.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private productImageRepo: Repository<ProductImage>,
    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
    @InjectRepository(Subcategory)
    private subcategoryRepo: Repository<Subcategory>,
    private productImageUploadService: ProductImageUploadService,
    private csvUploadService: CsvUploadService,
    private backendDataService: BackendDataService,
  ) {}

  // CRUD Operations
  async createProduct(dto: CreateProductDto, images?: Express.Multer.File[]) {
    // Transform form data
    const transformedDto = this.transformFormData(dto);

    // Validate category exists
    const category = await this.categoryRepo.findOne({ where: { id: transformedDto.categoryId } });
    if (!category) {
      throw new BadRequestException('Category not found');
    }

    // Validate subcategory exists if provided
    if (transformedDto.subCategoryId) {
      const subcategory = await this.subcategoryRepo.findOne({ where: { id: transformedDto.subCategoryId } });
      if (!subcategory) {
        throw new BadRequestException('Subcategory not found');
      }
    }

    // Validate product type specific requirements
    await this.validateProductTypeRequirements(transformedDto);

    // Validate pricing
    this.validatePricing(transformedDto);

    // Create product first (without images)
    const product = this.productRepo.create(transformedDto);
    const savedProduct = await this.productRepo.save(product);

    // Upload and save images if provided
    if (images && images.length > 0) {
      const uploadedImages = await this.productImageUploadService.uploadProductImages(
        images,
        savedProduct.id,
      );

      // Save image records to database
      const imageEntities = uploadedImages.map((img, index) =>
        this.productImageRepo.create({
          productId: savedProduct.id,
          imagePath: img.path,
          altText: `${transformedDto.productName} - Image ${index + 1}`,
          sortOrder: index,
        }),
      );

      await this.productImageRepo.save(imageEntities);
    }

    // Return product with images
    return this.findProductById(savedProduct.id);
  }

  private transformFormData(dto: any): CreateProductDto {
    const transformed = { ...dto };

    // Handle sizeIds array
    if (transformed.sizeIds && typeof transformed.sizeIds === 'string') {
      transformed.sizeIds = transformed.sizeIds.split(',').map(s => parseInt(s.trim()));
    }
    
    // Handle colorIds array
    if (transformed.colorIds && typeof transformed.colorIds === 'string') {
      transformed.colorIds = transformed.colorIds.split(',').map(c => parseInt(c.trim()));
    }
    
    // Handle boolean values
    if (transformed.isFeatured !== undefined) {
      transformed.isFeatured = transformed.isFeatured === 'true' || transformed.isFeatured === true;
    }

    return transformed;
  }

  private async validateProductTypeRequirements(dto: CreateProductDto): Promise<void> {
    // Check for product type mismatches based on product characteristics
    if (dto.productType === ProductType.CLOTHING) {
      // If product has accessory characteristics but is marked as clothing, suggest correction
      if (dto.accessoryType && !dto.fabricId) {
        throw new BadRequestException(
          'Product appears to be an accessory (has accessoryType) but is marked as clothing. ' +
          'Please set productType to "accessory" or provide fabricId for clothing products.'
        );
      }

      if (!dto.fabricId) {
        throw new BadRequestException('Fabric ID is required for clothing products');
      }
      if (!dto.sizeIds || dto.sizeIds.length === 0) {
        throw new BadRequestException('At least one size ID is required for clothing products');
      }
      if (!dto.colorIds || dto.colorIds.length === 0) {
        throw new BadRequestException('At least one color ID is required for clothing products');
      }

      // Validate that the backend data IDs exist
      try {
        await this.backendDataService.findFabricById(dto.fabricId);
      } catch (error) {
        throw new BadRequestException(`Fabric with ID ${dto.fabricId} not found`);
      }

      // Check if this is a bottom product and validate sizes accordingly
      let isBottom = false;
      if (dto.subCategoryId) {
        const subcategory = await this.subcategoryRepo.findOne({ where: { id: dto.subCategoryId } });
        if (subcategory) {
          const subcategoryName = subcategory.name.toLowerCase();
          isBottom = subcategoryName.includes('pant') || 
                     subcategoryName.includes('trouser') || 
                     subcategoryName.includes('jean') || 
                     subcategoryName.includes('short') || 
                     subcategoryName.includes('legging') || 
                     subcategoryName.includes('skirt') || 
                     subcategoryName.includes('bottom') ||
                     subcategoryName.includes('chino') ||
                     subcategoryName.includes('cargo');
        }
      }

      // Validate sizes - for bottoms, we expect numeric sizes (28, 30, 32, etc.)
      for (const sizeId of dto.sizeIds) {
        try {
          const size = await this.backendDataService.findSizeById(sizeId);
          
          // For bottoms, validate that sizes are numeric
          if (isBottom) {
            const sizeName = size.name.toLowerCase();
            const isNumericSize = /^\d+$/.test(sizeName) || 
                                 sizeName.includes('inch') || 
                                 sizeName.includes('waist') ||
                                 sizeName.includes('w');
            
            if (!isNumericSize) {
              throw new BadRequestException(
                `Bottom products require numeric sizes (28, 30, 32, etc.). Size "${size.name}" is not appropriate for bottoms.`
              );
            }
          }
        } catch (error) {
          throw new BadRequestException(`Size with ID ${sizeId} not found`);
        }
      }

      for (const colorId of dto.colorIds) {
        try {
          await this.backendDataService.findColorById(colorId);
        } catch (error) {
          throw new BadRequestException(`Color with ID ${colorId} not found`);
        }
      }

      // Validate sleeve type - not applicable for bottoms
      if (dto.sleeveTypeId) {
        if (isBottom) {
          throw new BadRequestException(
            `Sleeve type is not applicable for bottom products (pants, trousers, jeans, etc.). Please remove sleeveTypeId.`
          );
        }
        
        try {
          await this.backendDataService.findSleeveTypeById(dto.sleeveTypeId);
        } catch (error) {
          throw new BadRequestException(`Sleeve type with ID ${dto.sleeveTypeId} not found`);
        }
      }

      if (dto.fitTypeId) {
        try {
          await this.backendDataService.findFitTypeById(dto.fitTypeId);
        } catch (error) {
          throw new BadRequestException(`Fit type with ID ${dto.fitTypeId} not found`);
        }
      }

      if (dto.patternId) {
        try {
          await this.backendDataService.findPatternById(dto.patternId);
        } catch (error) {
          throw new BadRequestException(`Pattern with ID ${dto.patternId} not found`);
        }
      }
    } else if (dto.productType === ProductType.ACCESSORY) {
      if (!dto.accessoryType) {
        throw new BadRequestException('Accessory type is required for accessory products');
      }
      if (!dto.material) {
        throw new BadRequestException('Material is required for accessory products');
      }

      // If accessory has clothing-specific fields, suggest correction
      if (dto.fabricId || dto.sleeveTypeId || dto.fitTypeId || dto.patternId) {
        throw new BadRequestException(
          'Product is marked as accessory but contains clothing-specific fields (fabricId, sleeveTypeId, fitTypeId, patternId). ' +
          'Please set productType to "clothing" or remove clothing-specific fields.'
        );
      }
    }
  }

  private validatePricing(dto: CreateProductDto): void {
    if (dto.price < 0) {
      throw new BadRequestException('Price cannot be negative');
    }
    if (dto.discountPrice && dto.discountPrice > dto.price) {
      throw new BadRequestException('Discount price cannot be greater than regular price');
    }
  }

  async findAllProducts(filterDto: FilterProductDto) {
    const { page = 1, limit = 20, ...filters } = filterDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.subcategory', 'subcategory')
      .leftJoinAndSelect('product.images', 'images');

    // Apply status filter
    if (filters.status && filters.status !== 'all') {
      queryBuilder.andWhere('product.status = :status', { status: filters.status });
    } else if (!filters.status) {
      // Default to active products if no status filter is provided
      queryBuilder.andWhere('product.status = :status', { status: ProductStatus.ACTIVE });
    }
    // If status is 'all', don't apply any status filter

    // Apply filters
    if (filters.categoryId) {
      queryBuilder.andWhere('product.categoryId = :categoryId', { categoryId: filters.categoryId });
    }

    if (filters.subcategoryId) {
      queryBuilder.andWhere('product.subCategoryId = :subcategoryId', { subcategoryId: filters.subcategoryId });
    }

    if (filters.gender) {
      queryBuilder.andWhere('product.gender = :gender', { gender: filters.gender });
    }

    // Multi-select filters (plural) and single filters (singular) for backward compatibility
    if (filters.fabricIds && filters.fabricIds.length > 0) {
      queryBuilder.andWhere('product.fabricId IN (:...fabricIds)', { fabricIds: filters.fabricIds });
    } else if (filters.fabricId) {
      queryBuilder.andWhere('product.fabricId = :fabricId', { fabricId: filters.fabricId });
    }
    
    if (filters.sleeveTypeIds && filters.sleeveTypeIds.length > 0) {
      queryBuilder.andWhere('product.sleeveTypeId IN (:...sleeveTypeIds)', { sleeveTypeIds: filters.sleeveTypeIds });
    } else if (filters.sleeveTypeId) {
      queryBuilder.andWhere('product.sleeveTypeId = :sleeveTypeId', { sleeveTypeId: filters.sleeveTypeId });
    }
    
    if (filters.fitTypeIds && filters.fitTypeIds.length > 0) {
      queryBuilder.andWhere('product.fitTypeId IN (:...fitTypeIds)', { fitTypeIds: filters.fitTypeIds });
    } else if (filters.fitTypeId) {
      queryBuilder.andWhere('product.fitTypeId = :fitTypeId', { fitTypeId: filters.fitTypeId });
    }
    
    if (filters.patternIds && filters.patternIds.length > 0) {
      queryBuilder.andWhere('product.patternId IN (:...patternIds)', { patternIds: filters.patternIds });
    } else if (filters.patternId) {
      queryBuilder.andWhere('product.patternId = :patternId', { patternId: filters.patternId });
    }
    
    if (filters.accessoryTypeIds && filters.accessoryTypeIds.length > 0) {
      queryBuilder.andWhere('product.accessoryType IN (:...accessoryTypeIds)', { accessoryTypeIds: filters.accessoryTypeIds });
    } else if (filters.accessoryTypeId) {
      queryBuilder.andWhere('product.accessoryType = :accessoryTypeId', { accessoryTypeId: filters.accessoryTypeId });
    }
    
    if (filters.materialIds && filters.materialIds.length > 0) {
      queryBuilder.andWhere('product.material IN (:...materialIds)', { materialIds: filters.materialIds });
    } else if (filters.materialId) {
      queryBuilder.andWhere('product.material = :materialId', { materialId: filters.materialId });
    }

    if (filters.productType) {
      queryBuilder.andWhere('product.productType = :productType', { productType: filters.productType });
    }

    if (filters.minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', { minPrice: filters.minPrice });
    }

    if (filters.maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    if (filters.sizeIds && filters.sizeIds.length > 0) {
      // For simple-array columns in MySQL, we need to check if any of the sizeIds exist in the comma-separated string
      const sizeConditions = filters.sizeIds.map((_, index) => `FIND_IN_SET(:sizeId${index}, product.sizeIds)`).join(' OR ');
      const sizeParams = {};
      filters.sizeIds.forEach((sizeId, index) => {
        sizeParams[`sizeId${index}`] = sizeId.toString();
      });
      queryBuilder.andWhere(`(${sizeConditions})`, sizeParams);
    } else if (filters.sizeId) {
      // Single size filter for backward compatibility
      queryBuilder.andWhere('FIND_IN_SET(:sizeId, product.sizeIds)', { sizeId: filters.sizeId.toString() });
    }

    if (filters.colorIds && filters.colorIds.length > 0) {
      // For simple-array columns in MySQL, we need to check if any of the colorIds exist in the comma-separated string
      const colorConditions = filters.colorIds.map((_, index) => `FIND_IN_SET(:colorId${index}, product.colorIds)`).join(' OR ');
      const colorParams = {};
      filters.colorIds.forEach((colorId, index) => {
        colorParams[`colorId${index}`] = colorId.toString();
      });
      queryBuilder.andWhere(`(${colorConditions})`, colorParams);
    } else if (filters.colorId) {
      // Single color filter for backward compatibility
      queryBuilder.andWhere('FIND_IN_SET(:colorId, product.colorIds)', { colorId: filters.colorId.toString() });
    }

    if (filters.search) {
      queryBuilder.andWhere(
        '(LOWER(product.productName) LIKE LOWER(:search) OR LOWER(product.description) LIKE LOWER(:search) OR LOWER(product.brand) LIKE LOWER(:search))',
        { search: `%${filters.search}%` }
      );
    }

    if (filters.brand) {
      queryBuilder.andWhere('LOWER(product.brand) LIKE LOWER(:brand)', { brand: `%${filters.brand}%` });
    }

    if (filters.isFeatured !== undefined) {
      queryBuilder.andWhere('product.isFeatured = :isFeatured', { isFeatured: filters.isFeatured });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const products = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('product.createdAt', 'DESC')
      .addOrderBy('images.sortOrder', 'ASC')
      .getMany();

    // Transform image paths to full URLs
    const productsWithImageUrls = products.map(product => ({
      ...product,
      images: product.images.map(image => ({
        ...image,
        imageUrl: this.productImageUploadService.getImageUrl(image.imagePath)
      }))
    }));

    return {
      products: productsWithImageUrls,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findProductById(id: number) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['category', 'subcategory', 'images'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Transform image paths to full URLs
    const productWithImageUrls = {
      ...product,
      images: product.images.map(image => ({
        ...image,
        imageUrl: this.productImageUploadService.getImageUrl(image.imagePath)
      }))
    };

    return productWithImageUrls;
  }

  async updateProduct(id: number, dto: UpdateProductDto, images?: Express.Multer.File[]) {
    const product = await this.findProductById(id);

    // Transform form data
    const transformedDto = this.transformFormData(dto);

    // Validate category exists if categoryId is being updated
    if (transformedDto.categoryId !== undefined) {
      if (transformedDto.categoryId && transformedDto.categoryId > 0) {
        const category = await this.categoryRepo.findOne({ where: { id: transformedDto.categoryId } });
        if (!category) {
          throw new BadRequestException(`Category with ID ${transformedDto.categoryId} not found`);
        }
      } else {
        // Set to null if categoryId is 0, null, or undefined
        transformedDto.categoryId = null;
      }
    }

    // Validate subcategory exists if subCategoryId is being updated
    if (transformedDto.subCategoryId !== undefined) {
      if (transformedDto.subCategoryId && transformedDto.subCategoryId > 0) {
        const subcategory = await this.subcategoryRepo.findOne({ where: { id: transformedDto.subCategoryId } });
        if (!subcategory) {
          throw new BadRequestException(`Subcategory with ID ${transformedDto.subCategoryId} not found`);
        }
      } else {
        // Set to null if subCategoryId is 0, null, or undefined
        transformedDto.subCategoryId = null;
      }
    }

    // Validate product type specific requirements if product type is being changed
    if (transformedDto.productType && transformedDto.productType !== product.productType) {
      // Create a complete DTO for validation by merging existing product data with updates
      const validationDto = {
        ...product,
        ...transformedDto,
        // Ensure we have the updated values for validation
        productType: transformedDto.productType,
        fabricId: transformedDto.fabricId !== undefined ? transformedDto.fabricId : product.fabricId,
        sizeIds: transformedDto.sizeIds !== undefined ? transformedDto.sizeIds : product.sizeIds,
        colorIds: transformedDto.colorIds !== undefined ? transformedDto.colorIds : product.colorIds,
        accessoryType: transformedDto.accessoryType !== undefined ? transformedDto.accessoryType : product.accessoryType,
        material: transformedDto.material !== undefined ? transformedDto.material : product.material,
        sleeveTypeId: transformedDto.sleeveTypeId !== undefined ? transformedDto.sleeveTypeId : product.sleeveTypeId,
        fitTypeId: transformedDto.fitTypeId !== undefined ? transformedDto.fitTypeId : product.fitTypeId,
        patternId: transformedDto.patternId !== undefined ? transformedDto.patternId : product.patternId,
      } as CreateProductDto;
      
      await this.validateProductTypeRequirements(validationDto);
    } else if (transformedDto.productType === product.productType) {
      // Even if product type hasn't changed, validate if we're updating related fields
      const hasClothingFields = transformedDto.fabricId !== undefined || 
                               transformedDto.sleeveTypeId !== undefined || 
                               transformedDto.fitTypeId !== undefined || 
                               transformedDto.patternId !== undefined;
      
      const hasAccessoryFields = transformedDto.accessoryType !== undefined || 
                                transformedDto.material !== undefined;
      
      if (hasClothingFields || hasAccessoryFields) {
        const validationDto = {
          ...product,
          ...transformedDto,
        } as CreateProductDto;
        
        await this.validateProductTypeRequirements(validationDto);
      }
    }

    // Validate pricing
    if (transformedDto.price !== undefined || transformedDto.discountPrice !== undefined) {
      this.validatePricing({ ...product, ...transformedDto } as CreateProductDto);
    }

    // --- IMAGE UPDATE LOGIC ---
    if (images && images.length > 0) {
      // 1. Delete old images from file system
      await this.productImageUploadService.deleteProductImages(product.id);
      // 2. Delete image records from database
      await this.productImageRepo.delete({ productId: product.id });
      // 3. Upload new images
      const uploadedImages = await this.productImageUploadService.uploadProductImages(
        images,
        product.id,
      );
      // 4. Save new image records to database
      const imageEntities = uploadedImages.map((img, index) =>
        this.productImageRepo.create({
          productId: product.id,
          imagePath: img.path,
          altText: `${product.productName} - Image ${index + 1}`,
          sortOrder: index,
        }),
      );
      await this.productImageRepo.save(imageEntities);
    }
    // If no new images, keep existing images

    // Update product with transformed data
    await this.productRepo.update(id, transformedDto);

    return this.findProductById(id);
  }

  async removeProduct(id: number) {
    const product = await this.findProductById(id);

    // Delete associated images from file system
    await this.productImageUploadService.deleteProductImages(product.id);

    // Delete image records from database
    await this.productImageRepo.delete({ productId: product.id });

    // Delete product
    const result = await this.productRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Product not found');
    }

    return { deleted: true };
  }

  // Image management
  async removeProductImage(productId: number, imageId: number) {
    const image = await this.productImageRepo.findOne({
      where: { id: imageId, productId },
    });

    if (!image) {
      throw new NotFoundException('Product image not found');
    }

    // Delete from file system
    const filename = image.imagePath.split('/').pop();
    if (filename) {
      await this.productImageUploadService.deleteSingleImage(productId, filename);
    }

    // Delete from database
    await this.productImageRepo.delete(imageId);

    return { deleted: true };
  }

  // Featured and Low Stock Products
  async getFeaturedProducts(limit: number = 10) {
    const products = await this.productRepo.find({
      where: { isFeatured: true, status: ProductStatus.ACTIVE },
      relations: ['category', 'subcategory', 'images'],
      take: limit,
      order: { createdAt: 'DESC' },
    });

    // Transform image paths to full URLs
    return products.map(product => ({
      ...product,
      images: product.images.map(image => ({
        ...image,
        imageUrl: this.productImageUploadService.getImageUrl(image.imagePath)
      }))
    }));
  }

  async getLowStockProducts(threshold: number = 10) {
    const products = await this.productRepo.find({
      where: { stockQuantity: Between(0, threshold), status: ProductStatus.ACTIVE },
      relations: ['category', 'subcategory', 'images'],
      order: { stockQuantity: 'ASC' },
    });

    // Transform image paths to full URLs
    return products.map(product => ({
      ...product,
      images: product.images.map(image => ({
        ...image,
        imageUrl: this.productImageUploadService.getImageUrl(image.imagePath)
      }))
    }));
  }

  async getProductsByGender(gender: string, limit: number = 20) {
    const products = await this.productRepo.find({
      where: { gender: gender as any, status: ProductStatus.ACTIVE },
      relations: ['category', 'subcategory', 'images'],
      take: limit,
      order: { createdAt: 'DESC' },
    });

    // Transform image paths to full URLs
    return products.map(product => ({
      ...product,
      images: product.images.map(image => ({
        ...image,
        imageUrl: this.productImageUploadService.getImageUrl(image.imagePath)
      }))
    }));
  }

  async getProductCounts() {
    const [activeCount, inactiveCount, totalCount] = await Promise.all([
      this.productRepo.count({ where: { status: ProductStatus.ACTIVE } }),
      this.productRepo.count({ where: { status: ProductStatus.INACTIVE } }),
      this.productRepo.count(),
    ]);

    return {
      active: activeCount,
      inactive: inactiveCount,
      total: totalCount,
    };
  }

  // Bulk Upload (simplified for now)
  async bulkUploadProducts(csvFile: Express.Multer.File) {
    // Parse CSV
    const csvData = await this.csvUploadService.parseCsvFile(csvFile);
    
    // Validate data
    const { valid, errors } = this.csvUploadService.validateCsvData(csvData);
    
    if (errors.length > 0) {
      throw new BadRequestException(`CSV validation errors: ${errors.join(', ')}`);
    }

    const results = [];
    for (const row of valid) {
      try {
        // Convert CSV data to CreateProductDto format
        const productData: CreateProductDto = {
          productName: row.name,
          description: row.description,
          price: row.price,
          discountPrice: row.discountPrice,
          stockQuantity: row.stock,
          status: ProductStatus.ACTIVE,
          categoryId: row.categoryId,
          subCategoryId: row.subcategoryId,
          productType: row.productType,
          gender: row.gender,
          fabricId: row.fabricId,
          sizeIds: row.sizeIds ? row.sizeIds.split(',').map(s => parseInt(s.trim())) : undefined,
          colorIds: row.colorIds ? row.colorIds.split(',').map(c => parseInt(c.trim())) : undefined,
          sleeveTypeId: row.sleeveTypeId,
          fitTypeId: row.fitTypeId,
          patternId: row.patternId,
          accessoryType: row.accessoryType,
          material: row.material,
          accessoryColor: row.accessoryColor,
          warrantyPeriod: row.warrantyPeriod,
          sizeDetails: row.sizeDetails,
          isFeatured: row.isFeatured || false,
          sortOrder: row.sortOrder || 0,
          metaTitle: row.metaTitle,
          metaDescription: row.metaDescription,
          sku: row.sku,
          brand: row.brand,
        };

        const product = await this.createProduct(productData);
        results.push({ success: true, product });
      } catch (error) {
        results.push({ success: false, error: error.message });
      }
    }

    return results;
  }
} 