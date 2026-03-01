import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, LessThanOrEqual, MoreThanOrEqual, Not } from 'typeorm';
import { Banner } from './entities/banner.entity';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { FilterBannerDto } from './dto/filter-banner.dto';
import { BannerType, BannerStatus, BannerPosition } from '@/common/enums/banner-type.enum';
import { Category } from '@/modules/categories/entities/category.entity';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async createBanner(createBannerDto: CreateBannerDto): Promise<Banner> {
    // Validate date ranges and format
    if (createBannerDto.startDate || createBannerDto.endDate) {
      let startDate: Date | null = null;
      let endDate: Date | null = null;
      
      if (createBannerDto.startDate) {
        try {
          startDate = new Date(createBannerDto.startDate);
          if (isNaN(startDate.getTime())) {
            throw new BadRequestException('Start date must be a valid ISO 8601 date string');
          }
        } catch (error) {
          throw new BadRequestException('Start date must be a valid ISO 8601 date string');
        }
      }
      
      if (createBannerDto.endDate) {
        try {
          endDate = new Date(createBannerDto.endDate);
          if (isNaN(endDate.getTime())) {
            throw new BadRequestException('End date must be a valid ISO 8601 date string');
          }
        } catch (error) {
          throw new BadRequestException('End date must be a valid ISO 8601 date string');
        }
      }
      
      if (startDate && endDate && startDate >= endDate) {
        throw new BadRequestException('Start date must be before end date');
      }
    }

    // Validate categoryId if provided
    let categoryId = null;
    if (createBannerDto.categoryId && createBannerDto.categoryId > 0) {
      const category = await this.categoryRepository.findOne({
        where: { id: createBannerDto.categoryId }
      });
      
      if (!category) {
        throw new BadRequestException(`Category with ID ${createBannerDto.categoryId} not found`);
      }
      
      categoryId = createBannerDto.categoryId;
    }

    // Check for conflicting banners in the same position and type
    if (createBannerDto.position && createBannerDto.type) {
      const existingBanner = await this.bannerRepository.findOne({
        where: {
          position: createBannerDto.position,
          type: createBannerDto.type,
          isActive: true,
        },
      });

      if (existingBanner) {
        throw new ConflictException(
          `A banner already exists in position ${createBannerDto.position} for type ${createBannerDto.type}`,
        );
      }
    }

    const banner = this.bannerRepository.create({
      ...createBannerDto,
      categoryId,
      startDate: createBannerDto.startDate ? new Date(createBannerDto.startDate) : null,
      endDate: createBannerDto.endDate ? new Date(createBannerDto.endDate) : null,
    });

    return this.bannerRepository.save(banner);
  }

  async findAllBanners(filterDto: FilterBannerDto): Promise<{
    banners: Banner[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10, ...filters } = filterDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.bannerRepository
      .createQueryBuilder('banner')
      .leftJoinAndSelect('banner.category', 'category');

    // Apply filters
    if (filters.type) {
      queryBuilder.andWhere('banner.type = :type', { type: filters.type });
    }

    if (filters.status) {
      queryBuilder.andWhere('banner.status = :status', { status: filters.status });
    }

    if (filters.position) {
      queryBuilder.andWhere('banner.position = :position', { position: filters.position });
    }

    if (filters.categoryId) {
      queryBuilder.andWhere('banner.categoryId = :categoryId', { categoryId: filters.categoryId });
    }

    if (filters.isActive !== undefined) {
      queryBuilder.andWhere('banner.isActive = :isActive', { isActive: filters.isActive });
    }

    if (filters.search) {
      queryBuilder.andWhere(
        '(banner.title LIKE :search OR banner.description LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Get paginated results
    const banners = await queryBuilder
      .orderBy('banner.sortOrder', 'ASC')
      .addOrderBy('banner.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    return {
      banners,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findBannerById(id: number): Promise<Banner> {
    const banner = await this.bannerRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!banner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }

    return banner;
  }

  async findActiveBanners(): Promise<Banner[]> {
    const now = new Date();
    
    return this.bannerRepository
      .createQueryBuilder('banner')
      .leftJoinAndSelect('banner.category', 'category')
      .where('banner.isActive = :isActive', { isActive: true })
      .andWhere('banner.status = :status', { status: BannerStatus.ACTIVE })
      .andWhere('(banner.startDate IS NULL OR banner.startDate <= :now)', { now })
      .andWhere('(banner.endDate IS NULL OR banner.endDate >= :now)', { now })
      .orderBy('banner.sortOrder', 'ASC')
      .addOrderBy('banner.createdAt', 'DESC')
      .getMany();
  }

  async findBannersByType(type: BannerType): Promise<Banner[]> {
    return this.bannerRepository.find({
      where: { type, isActive: true },
      relations: ['category'],
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  async findBannersByPosition(position: BannerPosition): Promise<Banner[]> {
    return this.bannerRepository.find({
      where: { position, isActive: true },
      relations: ['category'],
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  async updateBanner(id: number, updateBannerDto: UpdateBannerDto): Promise<Banner> {
    const banner = await this.findBannerById(id);

    // Validate date ranges and format
    if (updateBannerDto.startDate || updateBannerDto.endDate) {
      let startDate: Date | null = null;
      let endDate: Date | null = null;
      
      if (updateBannerDto.startDate) {
        try {
          startDate = new Date(updateBannerDto.startDate);
          if (isNaN(startDate.getTime())) {
            throw new BadRequestException('Start date must be a valid ISO 8601 date string');
          }
        } catch (error) {
          throw new BadRequestException('Start date must be a valid ISO 8601 date string');
        }
      }
      
      if (updateBannerDto.endDate) {
        try {
          endDate = new Date(updateBannerDto.endDate);
          if (isNaN(endDate.getTime())) {
            throw new BadRequestException('End date must be a valid ISO 8601 date string');
          }
        } catch (error) {
          throw new BadRequestException('End date must be a valid ISO 8601 date string');
        }
      }
      
      if (startDate && endDate && startDate >= endDate) {
        throw new BadRequestException('Start date must be before end date');
      }
    }

    // Validate categoryId if provided
    let categoryId = banner.categoryId; // Keep existing value by default
    if (updateBannerDto.categoryId !== undefined) {
      if (updateBannerDto.categoryId && updateBannerDto.categoryId > 0) {
        const category = await this.categoryRepository.findOne({
          where: { id: updateBannerDto.categoryId }
        });
        
        if (!category) {
          throw new BadRequestException(`Category with ID ${updateBannerDto.categoryId} not found`);
        }
        
        categoryId = updateBannerDto.categoryId;
      } else {
        categoryId = null; // Set to null if categoryId is 0, null, or undefined
      }
    }

    // Check for conflicting banners (excluding current banner)
    if (updateBannerDto.position && updateBannerDto.type) {
      const existingBanner = await this.bannerRepository.findOne({
        where: {
          position: updateBannerDto.position,
          type: updateBannerDto.type,
          isActive: true,
          id: Not(id),
        },
      });

      if (existingBanner) {
        throw new ConflictException(
          `A banner already exists in position ${updateBannerDto.position} for type ${updateBannerDto.type}`,
        );
      }
    }

    // Create update object
    const updateData: any = { ...updateBannerDto };
    
    // Update categoryId
    updateData.categoryId = categoryId;
    
    // Update dates if provided
    if (updateBannerDto.startDate) {
      updateData.startDate = new Date(updateBannerDto.startDate);
    }
    if (updateBannerDto.endDate) {
      updateData.endDate = new Date(updateBannerDto.endDate);
    }

    Object.assign(banner, updateData);
    return this.bannerRepository.save(banner);
  }

  async deleteBanner(id: number): Promise<void> {
    const banner = await this.findBannerById(id);
    await this.bannerRepository.remove(banner);
  }

  async toggleBannerStatus(id: number): Promise<Banner> {
    const banner = await this.findBannerById(id);
    banner.isActive = !banner.isActive;
    return this.bannerRepository.save(banner);
  }

  async updateBannerStatus(id: number, status: BannerStatus): Promise<Banner> {
    const banner = await this.findBannerById(id);
    banner.status = status;
    return this.bannerRepository.save(banner);
  }

  async incrementClickCount(id: number): Promise<void> {
    await this.bannerRepository.increment({ id }, 'clickCount', 1);
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.bannerRepository.increment({ id }, 'viewCount', 1);
  }

  async getBannerStatistics(): Promise<{
    total: number;
    active: number;
    inactive: number;
    scheduled: number;
    expired: number;
    totalClicks: number;
    totalViews: number;
  }> {
    const now = new Date();
    
    const [total, active, inactive, scheduled, expired, totalClicks, totalViews] = await Promise.all([
      this.bannerRepository.count(),
      this.bannerRepository.count({ where: { isActive: true, status: BannerStatus.ACTIVE } }),
      this.bannerRepository.count({ where: { isActive: false } }),
      this.bannerRepository.count({ 
        where: { 
          isActive: true, 
          status: BannerStatus.SCHEDULED,
          startDate: MoreThanOrEqual(now)
        } 
      }),
      this.bannerRepository.count({ 
        where: { 
          endDate: LessThanOrEqual(now)
        } 
      }),
      this.bannerRepository.createQueryBuilder('banner')
        .select('SUM(banner.clickCount)', 'total')
        .getRawOne(),
      this.bannerRepository.createQueryBuilder('banner')
        .select('SUM(banner.viewCount)', 'total')
        .getRawOne(),
    ]);

    return {
      total,
      active,
      inactive,
      scheduled,
      expired,
      totalClicks: parseInt(totalClicks?.total || '0'),
      totalViews: parseInt(totalViews?.total || '0'),
    };
  }

  async reorderBanners(bannerIds: number[]): Promise<void> {
    for (let i = 0; i < bannerIds.length; i++) {
      await this.bannerRepository.update(bannerIds[i], { sortOrder: i });
    }
  }
} 