import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DeliveriesService } from './deliveries.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto';
import { UpdateDeliveryLocationDto } from './dto/update-delivery-location.dto';
import { Delivery } from './entities/delivery.entity';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@ApiTags('Deliveries')
@Controller('deliveries')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new delivery assignment' })
  @ApiResponse({ status: 201, description: 'Delivery created successfully', type: Delivery })
  create(@Body() dto: CreateDeliveryDto): Promise<Delivery> {
    return this.deliveriesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all deliveries (optionally filtered by delivery boy)' })
  @ApiResponse({ status: 200, description: 'List of deliveries', type: [Delivery] })
  @ApiQuery({ name: 'deliveryBoyId', required: false, type: Number, description: 'Filter by delivery boy ID' })
  findAll(@Query('deliveryBoyId') deliveryBoyId?: number): Promise<Delivery[]> {
    return this.deliveriesService.findAll(deliveryBoyId);
  }

  @Get('assigned')
  @ApiOperation({ summary: 'Get assigned deliveries for a delivery boy' })
  @ApiResponse({ status: 200, description: 'List of assigned deliveries', type: [Delivery] })
  findAssigned(@Query('deliveryBoyId') deliveryBoyId: number): Promise<Delivery[]> {
    return this.deliveriesService.findAssignedDeliveries(deliveryBoyId);
  }

  @Get('completed')
  @ApiOperation({ summary: 'Get completed deliveries for a delivery boy' })
  @ApiResponse({ status: 200, description: 'List of completed deliveries', type: [Delivery] })
  findCompleted(@Query('deliveryBoyId') deliveryBoyId: number): Promise<Delivery[]> {
    return this.deliveriesService.findCompletedDeliveries(deliveryBoyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get specific delivery details' })
  @ApiResponse({ status: 200, description: 'Delivery details', type: Delivery })
  findOne(@Param('id') id: number): Promise<Delivery> {
    return this.deliveriesService.findOne(id);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update delivery status' })
  @ApiResponse({ status: 200, description: 'Delivery status updated', type: Delivery })
  updateStatus(
    @Param('id') id: number,
    @Body() dto: UpdateDeliveryStatusDto,
  ): Promise<Delivery> {
    return this.deliveriesService.updateStatus(id, dto);
  }

  @Put(':id/location')
  @ApiOperation({ summary: 'Update delivery location' })
  @ApiResponse({ status: 200, description: 'Delivery location updated', type: Delivery })
  updateLocation(
    @Param('id') id: number,
    @Body() dto: UpdateDeliveryLocationDto,
  ): Promise<Delivery> {
    return this.deliveriesService.updateLocation(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a delivery' })
  @ApiResponse({ status: 200, description: 'Delivery deleted successfully' })
  remove(@Param('id') id: number): Promise<void> {
    return this.deliveriesService.remove(id);
  }
} 