import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CMSService } from './cms.service';
import { CreateCMSPageDto } from './dto/create-cms-page.dto';
import { UpdateCMSPageDto } from './dto/update-cms-page.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';

@ApiTags('cms')
@Controller('cms')
export class CMSController {
  constructor(private readonly cmsService: CMSService) {}

  // Public endpoints (no authentication required)
  @Get('pages')
  @ApiOperation({ summary: 'Get all active CMS pages' })
  @ApiResponse({
    status: 200,
    description: 'Active CMS pages retrieved successfully',
  })
  async findActive() {
    return await this.cmsService.findActive();
  }

  @Get('pages/:id')
  @ApiOperation({ summary: 'Get CMS page by ID' })
  @ApiResponse({
    status: 200,
    description: 'CMS page retrieved successfully',
  })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.cmsService.findOne(id);
  }

  @Get('pages/slug/:slug')
  @ApiOperation({ summary: 'Get CMS page by slug' })
  @ApiResponse({
    status: 200,
    description: 'CMS page retrieved successfully',
  })
  async findBySlug(@Param('slug') slug: string) {
    return await this.cmsService.findBySlug(slug);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search CMS pages' })
  @ApiQuery({ name: 'q', required: true, description: 'Search query' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  async searchPages(@Query('q') query: string) {
    return await this.cmsService.searchPages(query);
  }

  // Specific page type endpoints (public)
  @Get('about-us')
  @ApiOperation({ summary: 'Get About Us page' })
  @ApiResponse({
    status: 200,
    description: 'About Us page retrieved successfully',
  })
  async getAboutUs() {
    return await this.cmsService.getAboutUs();
  }

  @Get('terms')
  @ApiOperation({ summary: 'Get Terms & Conditions page' })
  @ApiResponse({
    status: 200,
    description: 'Terms page retrieved successfully',
  })
  async getTerms() {
    return await this.cmsService.getTerms();
  }

  @Get('privacy-policy')
  @ApiOperation({ summary: 'Get Privacy Policy page' })
  @ApiResponse({
    status: 200,
    description: 'Privacy Policy page retrieved successfully',
  })
  async getPrivacyPolicy() {
    return await this.cmsService.getPrivacyPolicy();
  }

  @Get('shipping-policy')
  @ApiOperation({ summary: 'Get Shipping Policy page' })
  @ApiResponse({
    status: 200,
    description: 'Shipping Policy page retrieved successfully',
  })
  async getShippingPolicy() {
    return await this.cmsService.getShippingPolicy();
  }

  @Get('return-policy')
  @ApiOperation({ summary: 'Get Return Policy page' })
  @ApiResponse({
    status: 200,
    description: 'Return Policy page retrieved successfully',
  })
  async getReturnPolicy() {
    return await this.cmsService.getReturnPolicy();
  }

  @Get('contact-info')
  @ApiOperation({ summary: 'Get Contact Information page' })
  @ApiResponse({
    status: 200,
    description: 'Contact Information page retrieved successfully',
  })
  async getContactInfo() {
    return await this.cmsService.getContactInfo();
  }

  @Get('faq')
  @ApiOperation({ summary: 'Get FAQ page' })
  @ApiResponse({
    status: 200,
    description: 'FAQ page retrieved successfully',
  })
  async getFAQ() {
    return await this.cmsService.getFAQ();
  }

  // Admin endpoints (require authentication)
  @Post('pages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new CMS page (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'CMS page created successfully',
  })
  async create(@Body() createCMSPageDto: CreateCMSPageDto) {
    return await this.cmsService.create(createCMSPageDto);
  }

  @Get('admin/pages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all CMS pages (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'All CMS pages retrieved successfully',
  })
  async findAll() {
    return await this.cmsService.findAll();
  }

  @Get('admin/statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get CMS page statistics (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'CMS page statistics retrieved successfully',
  })
  async getStatistics() {
    return await this.cmsService.getPageStatistics();
  }

  @Patch('pages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a CMS page (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'CMS page updated successfully',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCMSPageDto: UpdateCMSPageDto,
  ) {
    return await this.cmsService.update(id, updateCMSPageDto);
  }

  @Patch('pages/:id/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle CMS page active status (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'CMS page status toggled successfully',
  })
  async toggleActive(@Param('id', ParseIntPipe) id: number) {
    return await this.cmsService.toggleActive(id);
  }

  @Delete('pages/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a CMS page (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'CMS page deleted successfully',
  })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.cmsService.remove(id);
    return { message: 'CMS page deleted successfully' };
  }
} 