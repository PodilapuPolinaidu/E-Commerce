import { Controller, Get, Post, Patch, Delete, Param, Body, ParseIntPipe, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DeliveryBoysService } from './delivery-boys.service';
import { CreateDeliveryBoyDto } from './dto/create-delivery-boy.dto';
import { UpdateDeliveryBoyDto } from './dto/update-delivery-boy.dto';
import { DeliveryLoginDto } from './dto/delivery-login.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { WithdrawEarningsDto } from './dto/withdraw-earnings.dto';
import { DeliveryBoyStatus } from './entities/delivery-boy.entity';

@ApiTags('delivery-boys')
@Controller('delivery-boys')
export class DeliveryBoysController {
  constructor(private readonly service: DeliveryBoysService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new delivery boy' })
  @ApiResponse({ status: 201, description: 'Created' })
  create(@Body() dto: CreateDeliveryBoyDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all delivery boys' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a delivery boy by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a delivery boy' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDeliveryBoyDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a delivery boy' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Post('/login')
  @ApiOperation({ summary: 'Delivery boy login' })
  login(@Body() dto: DeliveryLoginDto) {
    return this.service.login(dto);
  }

  @Patch(':id/location')
  @ApiOperation({ summary: 'Update delivery boy location' })
  updateLocation(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.service.updateLocation(id, dto.latitude, dto.longitude);
  }

  @Get(':id/location')
  @ApiOperation({ summary: 'Get delivery boy location' })
  getLocation(@Param('id', ParseIntPipe) id: number) {
    return this.service.getLocation(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update delivery boy status' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.service.updateStatus(id, dto.status as DeliveryBoyStatus);
  }

  @Get(':id/earnings')
  @ApiOperation({ summary: 'Get delivery boy earnings' })
  @ApiQuery({ name: 'period', required: false, description: 'Period for earnings (day/week/month)', type: 'string' })
  async getEarnings(
    @Param('id', ParseIntPipe) id: number,
    @Query('period') period: 'day' | 'week' | 'month' = 'month',
  ) {
    return this.service.getEarnings(id, period);
  }

  @Get(':id/payments')
  @ApiOperation({ summary: 'Get delivery boy payments' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  async getPayments(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.service.getPayments(id, page, limit);
  }

  @Post(':id/withdraw')
  @ApiOperation({ summary: 'Withdraw earnings' })
  @ApiResponse({ status: 201, description: 'Withdrawal request created' })
  async withdrawEarnings(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: WithdrawEarningsDto,
  ) {
    return this.service.withdrawEarnings(id, dto);
  }
} 