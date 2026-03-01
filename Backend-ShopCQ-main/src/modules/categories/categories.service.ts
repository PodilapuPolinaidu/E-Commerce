import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { Subcategory } from './entities/subcategory.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import * as csv from 'csv-parser';
import { Readable } from 'stream';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
    @InjectRepository(Subcategory)
    private subcategoryRepo: Repository<Subcategory>,
  ) {}

  // Category CRUD
  async createCategory(dto: CreateCategoryDto) {
    const category = this.categoryRepo.create(dto);
    return this.categoryRepo.save(category);
  }

  async findAllCategories() {
    return this.categoryRepo.find({ relations: ['subcategories'] });
  }

  async findCategoryById(id: number) {
    const category = await this.categoryRepo.findOne({ where: { id }, relations: ['subcategories'] });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async updateCategory(id: number, dto: UpdateCategoryDto) {
    await this.categoryRepo.update(id, dto);
    return this.findCategoryById(id);
  }

  async removeCategory(id: number) {
    // First check if category exists
    const category = await this.categoryRepo.findOne({ 
      where: { id },
      relations: ['subcategories', 'products', 'banners']
    });
    
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Check for related data
    const hasSubcategories = category.subcategories && category.subcategories.length > 0;
    const hasProducts = category.products && category.products.length > 0;
    const hasBanners = category.banners && category.banners.length > 0;

    if (hasSubcategories || hasProducts || hasBanners) {
      const conflicts = [];
      if (hasSubcategories) conflicts.push(`${category.subcategories.length} subcategories`);
      if (hasProducts) conflicts.push(`${category.products.length} products`);
      if (hasBanners) conflicts.push(`${category.banners.length} banners`);
      
      throw new Error(
        `Cannot delete category "${category.name}" because it has related data: ${conflicts.join(', ')}. ` +
        'Please delete or reassign the related data first.'
      );
    }

    // If no conflicts, proceed with deletion
    const result = await this.categoryRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Category not found');
    }
    
    return { 
      deleted: true,
      message: `Category "${category.name}" deleted successfully`
    };
  }

  // Enable/Disable Category
  async setCategoryActive(id: number, isActive: boolean) {
    await this.categoryRepo.update(id, { isActive });
    return this.findCategoryById(id);
  }

  // Subcategory CRUD
  async createSubcategory(dto: CreateSubcategoryDto) {
    const subcategory = this.subcategoryRepo.create(dto);
    return this.subcategoryRepo.save(subcategory);
  }

  async findAllSubcategories() {
    return this.subcategoryRepo.find({ relations: ['category'] });
  }

  async findSubcategoryById(id: number) {
    try {
      const subcategory = await this.subcategoryRepo.findOne({ 
        where: { id }, 
        relations: ['category'] 
      });
      
      if (!subcategory) {
        throw new NotFoundException(`Subcategory with ID ${id} not found`);
      }
      
      return subcategory;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      
      // Log the error for debugging
      console.error(`Error finding subcategory with ID ${id}:`, error);
      throw new Error(`Failed to retrieve subcategory: ${error.message}`);
    }
  }

  async updateSubcategory(id: number, dto: UpdateSubcategoryDto) {
    await this.subcategoryRepo.update(id, dto);
    return this.findSubcategoryById(id);
  }

  async removeSubcategory(id: number) {
    // First check if subcategory exists
    const subcategory = await this.subcategoryRepo.findOne({ 
      where: { id },
      relations: ['products']
    });
    
    if (!subcategory) {
      throw new NotFoundException('Subcategory not found');
    }

    // Check for related products
    const hasProducts = subcategory.products && subcategory.products.length > 0;

    if (hasProducts) {
      throw new Error(
        `Cannot delete subcategory "${subcategory.name}" because it has ${subcategory.products.length} related products. ` +
        'Please delete or reassign the products first.'
      );
    }

    // If no conflicts, proceed with deletion
    const result = await this.subcategoryRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Subcategory not found');
    }
    
    return { 
      deleted: true,
      message: `Subcategory "${subcategory.name}" deleted successfully`
    };
  }

  async bulkUploadSubcategories(file: Express.Multer.File) {
    if (!file) throw new Error('CSV file is required');
    const results = [];
    const errors = [];
    const stream = Readable.from(file.buffer);

    return new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', async (row) => {
          try {
            const dto = {
              name: row.name,
              categoryId: Number(row.categoryId),
              gender: row.gender,
              description: row.description,
              image: row.image,
              isActive: row.isActive === 'true' || row.isActive === '1',
              sortOrder: Number(row.sortOrder),
            };
            await this.createSubcategory(dto);
            results.push(dto.name);
          } catch (err) {
            errors.push({ row, error: err.message });
          }
        })
        .on('end', () => {
          resolve({ success: results.length, errors });
        })
        .on('error', (err) => reject(err));
    });
  }

  async bulkUploadCategories(file: Express.Multer.File) {
    if (!file) throw new Error('CSV file is required');
    const results = [];
    const errors = [];
    const stream = Readable.from(file.buffer);

    return new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', (row) => {
          (async () => {
            try {
              const dto = {
                name: row.name,
                description: row.description,
                image: row.image,
                isActive: row.isActive === 'true' || row.isActive === '1',
                sortOrder: Number(row.sortOrder),
              };
              // Check for duplicate
              const exists = await this.categoryRepo.findOne({ where: { name: dto.name } });
              if (exists) {
                errors.push({ row, error: 'Category already exists' });
                return;
              }
              await this.createCategory(dto);
              results.push(dto.name);
            } catch (err) {
              errors.push({ row, error: err.message });
            }
          })();
        })
        .on('end', () => {
          resolve({ success: results.length, errors });
        })
        .on('error', (err) => reject(err));
    });
  }
} 