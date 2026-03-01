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
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { FilterBannerDto } from './dto/filter-banner.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';
import { BannerType, BannerStatus, BannerPosition } from '@/common/enums/banner-type.enum';

@ApiTags('banners')
@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new banner' })
  @ApiResponse({ status: 201, description: 'Banner created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'Banner conflict' })
  async createBanner(@Body() createBannerDto: CreateBannerDto) {
    return this.bannersService.createBanner(createBannerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all banners with filters' })
  @ApiResponse({ status: 200, description: 'Banners retrieved successfully' })
  async findAllBanners(@Query() filterDto: FilterBannerDto) {
    return this.bannersService.findAllBanners(filterDto);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active banners' })
  @ApiResponse({ status: 200, description: 'Active banners retrieved successfully' })
  async findActiveBanners() {
    return this.bannersService.findActiveBanners();
  }

  @Get('type/:type')
  @ApiOperation({ summary: 'Get banners by type' })
  @ApiResponse({ status: 200, description: 'Banners by type retrieved successfully' })
  async findBannersByType(@Param('type') type: BannerType) {
    return this.bannersService.findBannersByType(type);
  }

  @Get('position/:position')
  @ApiOperation({ summary: 'Get banners by position' })
  @ApiResponse({ status: 200, description: 'Banners by position retrieved successfully' })
  async findBannersByPosition(@Param('position') position: BannerPosition) {
    return this.bannersService.findBannersByPosition(position);
  }

  @Get('statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get banner statistics' })
  @ApiResponse({ status: 200, description: 'Banner statistics retrieved successfully' })
  async getBannerStatistics() {
    return this.bannersService.getBannerStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get banner by ID' })
  @ApiResponse({ status: 200, description: 'Banner retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async findBannerById(@Param('id', ParseIntPipe) id: number) {
    return this.bannersService.findBannerById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update banner' })
  @ApiResponse({ status: 200, description: 'Banner updated successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'Banner conflict' })
  async updateBanner(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBannerDto: UpdateBannerDto,
  ) {
    return this.bannersService.updateBanner(id, updateBannerDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete banner' })
  @ApiResponse({ status: 204, description: 'Banner deleted successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteBanner(@Param('id', ParseIntPipe) id: number) {
    await this.bannersService.deleteBanner(id);
  }

  @Put(':id/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle banner active status' })
  @ApiResponse({ status: 200, description: 'Banner status toggled successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async toggleBannerStatus(@Param('id', ParseIntPipe) id: number) {
    return this.bannersService.toggleBannerStatus(id);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update banner status' })
  @ApiResponse({ status: 200, description: 'Banner status updated successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async updateBannerStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: BannerStatus,
  ) {
    return this.bannersService.updateBannerStatus(id, status);
  }

  @Post(':id/click')
  @ApiOperation({ summary: 'Increment banner click count' })
  @ApiResponse({ status: 200, description: 'Click count incremented successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async incrementClickCount(@Param('id', ParseIntPipe) id: number) {
    await this.bannersService.incrementClickCount(id);
    return { message: 'Click count incremented successfully' };
  }

  @Post(':id/view')
  @ApiOperation({ summary: 'Increment banner view count' })
  @ApiResponse({ status: 200, description: 'View count incremented successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async incrementViewCount(@Param('id', ParseIntPipe) id: number) {
    await this.bannersService.incrementViewCount(id);
    return { message: 'View count incremented successfully' };
  }

  @Post('reorder')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reorder banners' })
  @ApiResponse({ status: 200, description: 'Banners reordered successfully' })
  async reorderBanners(@Body('bannerIds') bannerIds: number[]) {
    await this.bannersService.reorderBanners(bannerIds);
    return { message: 'Banners reordered successfully' };
  }
} 