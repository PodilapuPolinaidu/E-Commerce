import { Controller, Get, Post, Put, Patch, Delete, Param, Body, ParseIntPipe, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // Category endpoints
  @Post()
  @ApiOperation({ summary: 'Create category' })
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.createCategory(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  findAllCategories() {
    return this.categoriesService.findAllCategories();
  }

  // Subcategory endpoints - MUST come before :id routes to avoid conflicts
  @Post('subcategories')
  @ApiOperation({ summary: 'Create subcategory' })
  createSubcategory(@Body() dto: CreateSubcategoryDto) {
    return this.categoriesService.createSubcategory(dto);
  }

  @Get('subcategories')
  @ApiOperation({ summary: 'Get all subcategories' })
  findAllSubcategories() {
    return this.categoriesService.findAllSubcategories();
  }

  @Get('subcategories/:id')
  @ApiOperation({ summary: 'Get subcategory by id' })
  async findSubcategoryById(@Param('id', ParseIntPipe) id: number) {
    try {
      return await this.categoriesService.findSubcategoryById(id);
    } catch (error) {
      console.error(`Controller error for subcategory ID ${id}:`, error);
      throw error;
    }
  }

  @Put('subcategories/:id')
  @ApiOperation({ summary: 'Update subcategory' })
  updateSubcategory(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSubcategoryDto) {
    return this.categoriesService.updateSubcategory(id, dto);
  }

  @Delete('subcategories/:id')
  @ApiOperation({ summary: 'Delete subcategory' })
  removeSubcategory(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.removeSubcategory(id);
  }

  // Category :id routes - MUST come after subcategories routes
  @Get(':id')
  @ApiOperation({ summary: 'Get category by id' })
  findCategoryById(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findCategoryById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update category' })
  updateCategory(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.updateCategory(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete category' })
  removeCategory(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.removeCategory(id);
  }

  @Patch(':id/active')
  @ApiOperation({ summary: 'Enable/Disable category' })
  setCategoryActive(@Param('id', ParseIntPipe) id: number, @Body('isActive') isActive: boolean) {
    return this.categoriesService.setCategoryActive(id, isActive);
  }

  @Post('upload-csv')
  @UseInterceptors(FileInterceptor('csvFile'))
  @ApiOperation({ summary: 'Bulk upload categories via CSV' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        csvFile: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async uploadCategoriesCsv(@UploadedFile() file: Express.Multer.File) {
    return this.categoriesService.bulkUploadCategories(file);
  }

  @Post('subcategories/upload-csv')
  @UseInterceptors(FileInterceptor('csvFile'))
  @ApiOperation({ summary: 'Bulk upload subcategories via CSV' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        csvFile: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async uploadSubcategoriesCsv(@UploadedFile() file: Express.Multer.File) {
    return this.categoriesService.bulkUploadSubcategories(file);
  }
} 