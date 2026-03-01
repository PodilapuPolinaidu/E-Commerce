import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CmsPage, CMSPageType } from './entities/cms-page.entity';
import { CreateCMSPageDto } from './dto/create-cms-page.dto';
import { UpdateCMSPageDto } from './dto/update-cms-page.dto';

@Injectable()
export class CMSService {
  constructor(
    @InjectRepository(CmsPage)
    private cmsPageRepository: Repository<CmsPage>,
  ) {}

  async create(createCMSPageDto: CreateCMSPageDto): Promise<CmsPage> {
    const cmsPage = this.cmsPageRepository.create(createCMSPageDto);
    return await this.cmsPageRepository.save(cmsPage);
  }

  async findAll(): Promise<CmsPage[]> {
    return await this.cmsPageRepository.find({
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  async findActive(): Promise<CmsPage[]> {
    return await this.cmsPageRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<CmsPage> {
    const cmsPage = await this.cmsPageRepository.findOne({ where: { id } });
    if (!cmsPage) {
      throw new NotFoundException(`CMS page with ID ${id} not found`);
    }
    return cmsPage;
  }

  async findBySlug(slug: string): Promise<CmsPage> {
    const cmsPage = await this.cmsPageRepository.findOne({ 
      where: { slug, isActive: true } 
    });
    if (!cmsPage) {
      throw new NotFoundException(`CMS page with slug "${slug}" not found`);
    }
    return cmsPage;
  }

  async update(id: number, updateCMSPageDto: UpdateCMSPageDto): Promise<CmsPage> {
    const cmsPage = await this.findOne(id);
    Object.assign(cmsPage, updateCMSPageDto);
    return await this.cmsPageRepository.save(cmsPage);
  }

  async remove(id: number): Promise<void> {
    const cmsPage = await this.findOne(id);
    await this.cmsPageRepository.remove(cmsPage);
  }

  async toggleActive(id: number): Promise<CmsPage> {
    const cmsPage = await this.findOne(id);
    cmsPage.isActive = !cmsPage.isActive;
    return await this.cmsPageRepository.save(cmsPage);
  }

  async getPageByType(type: CMSPageType): Promise<CmsPage | null> {
    return await this.cmsPageRepository.findOne({
      where: { type, isActive: true },
    });
  }

  async getAboutUs(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.ABOUT_US);
  }

  async getTerms(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.TERMS);
  }

  async getPrivacyPolicy(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.PRIVACY_POLICY);
  }

  async getShippingPolicy(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.SHIPPING_POLICY);
  }

  async getReturnPolicy(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.RETURN_POLICY);
  }

  async getContactInfo(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.CONTACT_INFO);
  }

  async getFAQ(): Promise<CmsPage | null> {
    return await this.getPageByType(CMSPageType.FAQ);
  }

  async searchPages(query: string): Promise<CmsPage[]> {
    return await this.cmsPageRepository
      .createQueryBuilder('page')
      .where('page.title LIKE :query OR page.content LIKE :query', {
        query: `%${query}%`,
      })
      .andWhere('page.isActive = :isActive', { isActive: true })
      .orderBy('page.sortOrder', 'ASC')
      .getMany();
  }

  async getPageStatistics(): Promise<{
    totalPages: number;
    activePages: number;
    inactivePages: number;
    pagesByType: Record<string, number>;
  }> {
    const [totalPages, activePages, inactivePages, pagesByType] = await Promise.all([
      this.cmsPageRepository.count(),
      this.cmsPageRepository.count({ where: { isActive: true } }),
      this.cmsPageRepository.count({ where: { isActive: false } }),
      this.cmsPageRepository
        .createQueryBuilder('page')
        .select('page.type', 'type')
        .addSelect('COUNT(*)', 'count')
        .groupBy('page.type')
        .getRawMany(),
    ]);

    const pagesByTypeMap = pagesByType.reduce((acc, item) => {
      acc[item.type] = parseInt(item.count);
      return acc;
    }, {} as Record<string, number>);

    return {
      totalPages,
      activePages,
      inactivePages,
      pagesByType: pagesByTypeMap,
    };
  }
} 