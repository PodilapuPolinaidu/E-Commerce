import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  UseInterceptors,
  UploadedFiles,
  UploadedFile,
  BadRequestException,
  UseGuards,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiBearerAuth, ApiQuery, ApiResponse, ApiParam } from '@nestjs/swagger';
import { Response } from 'express';
import { join } from 'path';
import { existsSync } from 'fs';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { BulkUploadDto } from './dto/bulk-upload.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new product with images' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        productName: { type: 'string', description: 'Product name/title' },
        description: { type: 'string', description: 'Product description' },
        price: { type: 'number', description: 'Product price' },
        discountPrice: { type: 'number', description: 'Discount price' },
        stockQuantity: { type: 'number', description: 'Available stock quantity' },
        status: { type: 'string', enum: ['active', 'inactive'], description: 'Product status' },
        categoryId: { type: 'number', description: 'Category ID' },
        subCategoryId: { type: 'number', description: 'Subcategory ID' },
        productType: { type: 'string', enum: ['clothing', 'accessory'], description: 'Product type' },
        gender: { type: 'string', enum: ['men', 'women', 'unisex', 'kids'], description: 'Gender' },
        fabric: { type: 'string', enum: ['cotton', 'polyester', 'silk', 'linen', 'denim'], description: 'Fabric type (clothing only)' },
        sizes: { type: 'string', description: 'Available sizes (comma-separated, clothing only). For bottoms use numeric sizes (28,30,32), for tops use standard sizes (S,M,L,XL)' },
        colors: { type: 'string', description: 'Available colors (comma-separated, clothing only)' },
        sleeveType: { type: 'string', enum: ['full', 'half', 'sleeveless'], description: 'Sleeve type (tops only, not applicable for bottoms like pants/jeans)' },
        fitType: { type: 'string', enum: ['regular', 'slim', 'oversized'], description: 'Fit type (clothing only)' },
        pattern: { type: 'string', enum: ['plain', 'printed', 'striped', 'checked'], description: 'Pattern type (clothing only)' },
        accessoryType: { type: 'string', enum: ['watch', 'sunglasses', 'bag', 'belt', 'jewelry'], description: 'Accessory type (accessory only)' },
        material: { type: 'string', enum: ['leather', 'metal', 'plastic', 'fabric'], description: 'Material type (accessory only)' },
        accessoryColor: { type: 'string', description: 'Accessory color (accessory only)' },
        warrantyPeriod: { type: 'string', description: 'Warranty period (accessory only)' },
        sizeDetails: { type: 'string', description: 'Size details (accessory only)' },
        isFeatured: { type: 'boolean', description: 'Featured product flag' },
        sortOrder: { type: 'number', description: 'Sort order' },
        metaTitle: { type: 'string', description: 'Meta title for SEO' },
        metaDescription: { type: 'string', description: 'Meta description for SEO' },
        sku: { type: 'string', description: 'SKU code' },
        brand: { type: 'string', description: 'Brand name' },
        images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Product images (JPG, PNG, WEBP, max 5MB each)',
        },
      },
      required: ['productName', 'price', 'stockQuantity', 'categoryId', 'subCategoryId', 'productType', 'gender'],
    },
  })
  @UseInterceptors(FilesInterceptor('images', 10))
  async createProduct(
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles() images?: Express.Multer.File[],
  ) {
    return this.productsService.createProduct(createProductDto, images);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all products with comprehensive filters',
    description: `Retrieve products with advanced filtering options including category, gender, fabric, brand, colors, sizes, price range, and more. Supports pagination and status filtering.

**Example Usage:**
- \`GET /products\` - Get all active products (default)
- \`GET /products?gender=men&productType=clothing\` - Men's clothing
- \`GET /products?fabric=cotton&sizes=S,M,L&colors=red,blue\` - Cotton products in specific sizes and colors
- \`GET /products?minPrice=50&maxPrice=200&brand=nike\` - Nike products between $50-$200
- \`GET /products?status=all&limit=100\` - All products (including inactive) with 100 per page
- \`GET /products?search=shirt&isFeatured=true\` - Featured products containing "shirt" in name/description/brand`
  })
  @ApiQuery({ name: 'categoryId', required: false, type: Number, description: 'Filter by category ID' })
  @ApiQuery({ name: 'subcategoryId', required: false, type: Number, description: 'Filter by subcategory ID' })
  @ApiQuery({ 
    name: 'gender', 
    required: false, 
    enum: ['men', 'women', 'unisex', 'kids'], 
    description: 'Filter by gender' 
  })
  @ApiQuery({ 
    name: 'fabric', 
    required: false, 
    enum: ['cotton', 'polyester', 'silk', 'linen', 'denim'], 
    description: 'Filter by fabric type (for clothing products)' 
  })
  @ApiQuery({ 
    name: 'sleeveType', 
    required: false, 
    enum: ['full', 'half', 'sleeveless'], 
    description: 'Filter by sleeve type (for clothing products)' 
  })
  @ApiQuery({ 
    name: 'fitType', 
    required: false, 
    enum: ['regular', 'slim', 'oversized'], 
    description: 'Filter by fit type (for clothing products)' 
  })
  @ApiQuery({ 
    name: 'pattern', 
    required: false, 
    enum: ['plain', 'printed', 'striped', 'checked'], 
    description: 'Filter by pattern type (for clothing products)' 
  })
  @ApiQuery({ 
    name: 'accessoryType', 
    required: false, 
    enum: ['watch', 'sunglasses', 'bag', 'belt', 'jewelry'], 
    description: 'Filter by accessory type (for accessory products)' 
  })
  @ApiQuery({ 
    name: 'material', 
    required: false, 
    enum: ['leather', 'metal', 'plastic', 'fabric'], 
    description: 'Filter by material type (for accessory products)' 
  })
  @ApiQuery({ 
    name: 'sizes', 
    required: false, 
    type: String, 
    description: 'Filter by sizes (comma-separated, e.g., "S,M,L")' 
  })
  @ApiQuery({ 
    name: 'colors', 
    required: false, 
    type: String, 
    description: 'Filter by colors (comma-separated, e.g., "red,blue,black")' 
  })
  @ApiQuery({ 
    name: 'minPrice', 
    required: false, 
    type: Number, 
    description: 'Minimum price filter' 
  })
  @ApiQuery({ 
    name: 'maxPrice', 
    required: false, 
    type: Number, 
    description: 'Maximum price filter' 
  })
  @ApiQuery({ 
    name: 'productType', 
    required: false, 
    enum: ['clothing', 'accessory'], 
    description: 'Filter by product type' 
  })
  @ApiQuery({ 
    name: 'search', 
    required: false, 
    type: String, 
    description: 'Search in product name, description, and brand' 
  })
  @ApiQuery({ 
    name: 'brand', 
    required: false, 
    type: String, 
    description: 'Filter by brand name' 
  })
  @ApiQuery({ 
    name: 'isFeatured', 
    required: false, 
    type: Boolean, 
    description: 'Filter by featured status' 
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    enum: ['active', 'inactive', 'all'], 
    description: 'Filter by product status. Use "all" to get all products regardless of status.' 
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    type: Number, 
    description: 'Page number for pagination (default: 1)' 
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: Number, 
    description: 'Number of products per page (default: 50, max: 200)' 
  })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        products: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              productName: { type: 'string' },
              description: { type: 'string' },
              price: { type: 'number' },
              discountPrice: { type: 'number' },
              stockQuantity: { type: 'number' },
              status: { type: 'string' },
              productType: { type: 'string' },
              gender: { type: 'string' },
              fabric: { type: 'string' },
              sizes: { type: 'array', items: { type: 'string' } },
              colors: { type: 'array', items: { type: 'string' } },
              sleeveType: { type: 'string' },
              fitType: { type: 'string' },
              pattern: { type: 'string' },
              accessoryType: { type: 'string' },
              material: { type: 'string' },
              brand: { type: 'string' },
              isFeatured: { type: 'boolean' },
              category: { type: 'object' },
              subcategory: { type: 'object' },
              images: { type: 'array' }
            }
          }
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number' },
            limit: { type: 'number' },
            total: { type: 'number' },
            pages: { type: 'number' }
          }
        }
      }
    }
  })
  async findAllProducts(@Query() filterDto: FilterProductDto) {
    return this.productsService.findAllProducts(filterDto);
  }

  @Get('all-status')
  @ApiOperation({ 
    summary: 'Get all products regardless of status (for admin use)',
    description: 'Retrieve all products including both active and inactive ones. Uses the same filtering options as the main products endpoint.'
  })
  @ApiResponse({
    status: 200,
    description: 'All products retrieved successfully (including inactive)',
    schema: {
      type: 'object',
      properties: {
        products: { type: 'array' },
        pagination: { type: 'object' }
      }
    }
  })
  async findAllProductsWithStatus(@Query() filterDto: FilterProductDto) {
    // Override status to 'all' to get all products
    filterDto.status = 'all';
    return this.productsService.findAllProducts(filterDto);
  }

  @Get('featured')
  @ApiOperation({ 
    summary: 'Get featured products',
    description: 'Retrieve products marked as featured. These are typically highlighted products for promotional purposes.'
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: Number, 
    description: 'Number of featured products to return (default: 10)' 
  })
  @ApiResponse({
    status: 200,
    description: 'Featured products retrieved successfully',
    schema: {
      type: 'array',
      items: { type: 'object' }
    }
  })
  async getFeaturedProducts(@Query('limit') limit?: number) {
    return this.productsService.getFeaturedProducts(limit);
  }

  @Get('gender/:gender')
  @ApiOperation({ 
    summary: 'Get products by gender',
    description: 'Retrieve products filtered by specific gender. Supports all other filtering options in addition to gender.'
  })
  @ApiQuery({ 
    name: 'gender', 
    required: true, 
    enum: ['men', 'women', 'unisex', 'kids'], 
    description: 'Gender to filter by (from path parameter)' 
  })
  @ApiResponse({
    status: 200,
    description: 'Products filtered by gender retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        products: { type: 'array' },
        pagination: { type: 'object' }
      }
    }
  })
  async getProductsByGender(
    @Param('gender') gender: string,
    @Query() filterDto: FilterProductDto,
  ) {
    // Override the gender filter with the path parameter
    filterDto.gender = gender as any;
    return this.productsService.findAllProducts(filterDto);
  }

  @Get('low-stock')
  @ApiOperation({ 
    summary: 'Get low stock products',
    description: 'Retrieve products with stock quantity below the specified threshold. Useful for inventory management.'
  })
  @ApiQuery({ 
    name: 'threshold', 
    required: false, 
    type: Number, 
    description: 'Stock threshold (default: 10). Products with stock <= threshold will be returned.' 
  })
  @ApiResponse({
    status: 200,
    description: 'Low stock products retrieved successfully',
    schema: {
      type: 'array',
      items: { type: 'object' }
    }
  })
  async getLowStockProducts(@Query('threshold') threshold?: number) {
    return this.productsService.getLowStockProducts(threshold);
  }

  @Get('counts')
  @ApiOperation({ 
    summary: 'Get product counts by status',
    description: 'Retrieve counts of products grouped by their status (active, inactive, total). Useful for dashboard statistics.'
  })
  @ApiResponse({
    status: 200,
    description: 'Product counts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        active: { type: 'number', description: 'Number of active products' },
        inactive: { type: 'number', description: 'Number of inactive products' },
        total: { type: 'number', description: 'Total number of products' }
      }
    }
  })
  async getProductCounts() {
    return this.productsService.getProductCounts();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by id' })
  async findProductById(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findProductById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update product (including images)', description: 'You can upload new images to replace all existing product photos. If no images are uploaded, existing images are kept.' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        productName: { type: 'string', description: 'Product name/title' },
        description: { type: 'string', description: 'Product description' },
        price: { type: 'number', description: 'Product price' },
        discountPrice: { type: 'number', description: 'Discount price' },
        stockQuantity: { type: 'number', description: 'Available stock quantity' },
        status: { type: 'string', enum: ['active', 'inactive'], description: 'Product status' },
        categoryId: { type: 'number', description: 'Category ID' },
        subCategoryId: { type: 'number', description: 'Subcategory ID' },
        productType: { type: 'string', enum: ['clothing', 'accessory'], description: 'Product type' },
        gender: { type: 'string', enum: ['men', 'women', 'unisex', 'kids'], description: 'Gender' },
        fabric: { type: 'string', enum: ['cotton', 'polyester', 'silk', 'linen', 'denim'], description: 'Fabric type (clothing only)' },
        sizes: { type: 'string', description: 'Available sizes (comma-separated, clothing only). For bottoms use numeric sizes (28,30,32), for tops use standard sizes (S,M,L,XL)' },
        colors: { type: 'string', description: 'Available colors (comma-separated, clothing only)' },
        sleeveType: { type: 'string', enum: ['full', 'half', 'sleeveless'], description: 'Sleeve type (tops only, not applicable for bottoms like pants/jeans)' },
        fitType: { type: 'string', enum: ['regular', 'slim', 'oversized'], description: 'Fit type (clothing only)' },
        pattern: { type: 'string', enum: ['plain', 'printed', 'striped', 'checked'], description: 'Pattern type (clothing only)' },
        accessoryType: { type: 'string', enum: ['watch', 'sunglasses', 'bag', 'belt', 'jewelry'], description: 'Accessory type (accessory only)' },
        material: { type: 'string', enum: ['leather', 'metal', 'plastic', 'fabric'], description: 'Material type (accessory only)' },
        accessoryColor: { type: 'string', description: 'Accessory color (accessory only)' },
        warrantyPeriod: { type: 'string', description: 'Warranty period (accessory only)' },
        sizeDetails: { type: 'string', description: 'Size details (accessory only)' },
        isFeatured: { type: 'boolean', description: 'Featured product flag' },
        sortOrder: { type: 'number', description: 'Sort order' },
        metaTitle: { type: 'string', description: 'Meta title for SEO' },
        metaDescription: { type: 'string', description: 'Meta description for SEO' },
        sku: { type: 'string', description: 'SKU code' },
        brand: { type: 'string', description: 'Brand name' },
        images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Product images (JPG, PNG, WEBP, max 5MB each)',
        },
      },
      required: ['productName', 'price', 'stockQuantity', 'categoryId', 'subCategoryId', 'productType', 'gender'],
    },
  })
  @UseInterceptors(FilesInterceptor('images', 10))
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFiles() images?: Express.Multer.File[],
  ) {
    return this.productsService.updateProduct(id, updateProductDto, images);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete product' })
  async removeProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.removeProduct(id);
  }

  @Delete(':productId/images/:imageId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove product image' })
  async removeProductImage(
    @Param('productId', ParseIntPipe) productId: number,
    @Param('imageId', ParseIntPipe) imageId: number,
  ) {
    return this.productsService.removeProductImage(productId, imageId);
  }

  @Post('bulk-upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bulk upload products via CSV' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        csvFile: {
          type: 'string',
          format: 'binary',
          description: 'CSV file containing products',
        },
      },
      required: ['csvFile'],
    },
  })
  @UseInterceptors(FileInterceptor('csvFile'))
  async bulkUploadProducts(
    @UploadedFile() csvFile: Express.Multer.File,
  ) {
    if (!csvFile) {
      throw new BadRequestException('CSV file is required');
    }

    return this.productsService.bulkUploadProducts(csvFile);
  }

  @Post('upload-images')
  @ApiOperation({ summary: 'Upload product images' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 10))
  async uploadImages(@UploadedFiles() images: Express.Multer.File[]) {
    if (!images || images.length === 0) {
      throw new BadRequestException('No images uploaded');
    }

    // This would typically be handled by the FileUploadService directly
    // For now, we'll return the file information
    return {
      message: 'Images uploaded successfully',
      count: images.length,
      files: images.map(file => ({
        originalname: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
      })),
    };
  }

  @Get('images/:productId/:filename')
  @ApiOperation({ summary: 'Serve product image with CORS headers' })
  @ApiParam({ name: 'productId', description: 'Product ID' })
  @ApiParam({ name: 'filename', description: 'Image filename' })
  async serveProductImage(
    @Param('productId') productId: string,
    @Param('filename') filename: string,
    @Res() res: any,
  ) {
    const imagePath = join(process.cwd(), 'uploads', 'products', productId, filename);
    
    if (!existsSync(imagePath)) {
      throw new NotFoundException('Image not found');
    }

    // Set CORS headers for images
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Cross-Origin-Embedder-Policy', 'unsafe-none');

    return res.sendFile(imagePath);
  }
} 