import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { ValidateCouponDto } from './dto/validate-coupon.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';
import { Coupon } from './entities/coupon.entity';

@ApiTags('coupons')
@Controller('coupons')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new coupon (admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Coupon created successfully',
    type: Coupon,
  })
  @ApiResponse({ status: 400, description: 'Bad request - invalid coupon data' })
  @ApiResponse({ status: 409, description: 'Coupon code already exists' })
  async create(@Body() createCouponDto: CreateCouponDto): Promise<Coupon> {
    return await this.couponsService.create(createCouponDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all coupons (paginated)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Filter by active status', type: 'boolean' })
  @ApiResponse({
    status: 200,
    description: 'Coupons retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        coupons: { type: 'array', items: { $ref: '#/components/schemas/Coupon' } },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('isActive') isActive?: boolean,
  ) {
    return await this.couponsService.findAll(page, limit, isActive);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active coupons' })
  @ApiResponse({
    status: 200,
    description: 'Active coupons retrieved successfully',
    type: [Coupon],
  })
  async getActiveCoupons(): Promise<Coupon[]> {
    return await this.couponsService.getActiveCoupons();
  }

  @Get('statistics')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get coupon statistics (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Coupon statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalCoupons: { type: 'number' },
        activeCoupons: { type: 'number' },
        expiredCoupons: { type: 'number' },
        totalUsage: { type: 'number' },
        averageUsage: { type: 'number' },
      },
    },
  })
  async getCouponStatistics() {
    return await this.couponsService.getCouponStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get coupon by ID' })
  @ApiParam({ name: 'id', description: 'Coupon ID' })
  @ApiResponse({
    status: 200,
    description: 'Coupon retrieved successfully',
    type: Coupon,
  })
  @ApiResponse({ status: 404, description: 'Coupon not found' })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Coupon> {
    return await this.couponsService.findOne(id);
  }

  @Get('code/:code')
  @ApiOperation({ summary: 'Get coupon by code' })
  @ApiParam({ name: 'code', description: 'Coupon code' })
  @ApiResponse({
    status: 200,
    description: 'Coupon retrieved successfully',
    type: Coupon,
  })
  @ApiResponse({ status: 404, description: 'Coupon not found' })
  async findByCode(@Param('code') code: string): Promise<Coupon> {
    return await this.couponsService.findByCode(code);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update coupon (admin only)' })
  @ApiParam({ name: 'id', description: 'Coupon ID' })
  @ApiResponse({
    status: 200,
    description: 'Coupon updated successfully',
    type: Coupon,
  })
  @ApiResponse({ status: 400, description: 'Bad request - invalid coupon data' })
  @ApiResponse({ status: 404, description: 'Coupon not found' })
  @ApiResponse({ status: 409, description: 'Coupon code already exists' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCouponDto: UpdateCouponDto,
  ): Promise<Coupon> {
    return await this.couponsService.update(id, updateCouponDto);
  }

  @Put(':id/toggle')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Toggle coupon active status (admin only)' })
  @ApiParam({ name: 'id', description: 'Coupon ID' })
  @ApiResponse({
    status: 200,
    description: 'Coupon status toggled successfully',
    type: Coupon,
  })
  @ApiResponse({ status: 404, description: 'Coupon not found' })
  async toggleActive(@Param('id', ParseIntPipe) id: number): Promise<Coupon> {
    return await this.couponsService.toggleActive(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete coupon (admin only)' })
  @ApiParam({ name: 'id', description: 'Coupon ID' })
  @ApiResponse({
    status: 200,
    description: 'Coupon deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Cannot delete used coupon' })
  @ApiResponse({ status: 404, description: 'Coupon not found' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    return await this.couponsService.remove(id);
  }

  @Post('validate')
  @ApiOperation({ summary: 'Validate coupon code' })
  @ApiResponse({
    status: 200,
    description: 'Coupon validation result',
    schema: {
      type: 'object',
      properties: {
        isValid: { type: 'boolean' },
        coupon: { $ref: '#/components/schemas/Coupon' },
        discount: { type: 'number' },
        message: { type: 'string' },
      },
    },
  })
  async validateCoupon(
    @Request() req,
    @Body() validateCouponDto: ValidateCouponDto,
  ) {
    // Add user ID to validation if available
    if (req.user) {
      validateCouponDto.userId = req.user.id;
    }
    
    return await this.couponsService.validateCoupon(validateCouponDto);
  }
} 