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
  Res,
  Header,
  StreamableFile,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Response } from 'express';
import { OrdersService } from './orders.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';
import { Order } from './entities/order.entity';
import { InvoiceService } from './services/invoice.service';
import { AssignDeliveryBoyDto } from './dto/assign-delivery-boy.dto';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto';

@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly invoiceService: InvoiceService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Place a new order' })
  @ApiResponse({
    status: 201,
    description: 'Order placed successfully',
    type: Order,
  })
  async placeOrder(@Request() req, @Body() placeOrderDto: PlaceOrderDto): Promise<Order> {
    return await this.ordersService.placeOrder(req.user.id, placeOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user orders (paginated)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  async getUserOrders(
    @Request() req,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return await this.ordersService.getUserOrders(req.user.id, page, limit);
  }

  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all orders (admin only)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by order status' })
  async getAllOrders(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('status') status?: string,
  ) {
    return await this.ordersService.getAllOrders(page, limit, status as any);
  }

  @Get('delivery-boy')
  @ApiOperation({ summary: 'Get orders assigned to delivery boy' })
  @ApiQuery({ name: 'deliveryBoyId', required: true, description: 'Delivery boy ID', type: 'number' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by order status' })
  @ApiQuery({ name: 'sort', required: false, description: 'Sort order (asc/desc)', type: 'string' })
  async getDeliveryBoyOrders(
    @Query('deliveryBoyId', ParseIntPipe) deliveryBoyId: number,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('status') status?: string,
    @Query('sort') sort: 'asc' | 'desc' = 'desc',
  ) {
    return await this.ordersService.getDeliveryBoyOrders(deliveryBoyId, page, limit, status as any, sort);
  }

  @Get('delivery-boy/stats')
  @ApiOperation({ summary: 'Get delivery boy order statistics' })
  @ApiQuery({ name: 'deliveryBoyId', required: true, description: 'Delivery boy ID', type: 'number' })
  @ApiQuery({ name: 'period', required: false, description: 'Period for stats (day/week/month)', type: 'string' })
  async getDeliveryBoyOrderStats(
    @Query('deliveryBoyId', ParseIntPipe) deliveryBoyId: number,
    @Query('period') period: 'day' | 'week' | 'month' = 'week',
  ) {
    return await this.ordersService.getDeliveryBoyOrderStats(deliveryBoyId, period);
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get order statistics (admin only)' })
  async getOrderStatistics() {
    return await this.ordersService.getOrderStatistics();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiParam({ name: 'id', description: 'Order ID' })
  async getOrderById(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Order> {
    const isAdmin = req.user.role === UserRole.ADMIN;
    return await this.ordersService.getOrderById(id, req.user.id, isAdmin);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update order status' })
  @ApiParam({ name: 'id', description: 'Order ID' })
  async updateOrderStatus(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const isAdmin = req.user.role === UserRole.ADMIN;
    return await this.ordersService.updateOrderStatus(id, updateDto, req.user.id, isAdmin);
  }

  @Delete(':id/cancel')
  @ApiOperation({ summary: 'Cancel order' })
  @ApiParam({ name: 'id', description: 'Order ID' })
  async cancelOrder(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Order> {
    const isAdmin = req.user.role === UserRole.ADMIN;
    return await this.ordersService.cancelOrder(id, req.user.id, isAdmin);
  }

  @Patch(':id/assign')
  @ApiOperation({ summary: 'Assign a delivery boy to an order' })
  @ApiResponse({ status: 200, description: 'Delivery boy assigned' })
  async assignDeliveryBoy(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignDeliveryBoyDto,
  ) {
    return this.ordersService.assignDeliveryBoy(id, dto);
  }

  @Patch(':id/delivery-status')
  @ApiOperation({ summary: 'Update delivery status for an order' })
  @ApiResponse({ status: 200, description: 'Delivery status updated' })
  async updateDeliveryStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeliveryStatusDto,
  ) {
    return this.ordersService.updateDeliveryStatus(id, dto);
  }

  @Get(':id/invoice')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Download invoice PDF for an order' })
  @ApiResponse({ status: 200, description: 'Invoice PDF generated successfully' })
  @ApiResponse({ status: 500, description: 'Error generating invoice' })
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="invoice.pdf"')
  async downloadInvoice(@Param('id', ParseIntPipe) id: number, @Request() req) {
    try {
      const isAdmin = req.user.role === UserRole.ADMIN;
      const order = await this.ordersService.getOrderById(id, req.user.id, isAdmin);
      
      // Debug: Log order data
      console.log('Order ID:', order.id);
      console.log('User:', order.user ? { name: order.user.name, email: order.user.email, phone: order.user.phone } : 'MISSING');
      console.log('Address:', order.address ? { addressLine: order.address.addressLine, city: order.address.city } : 'MISSING');
      console.log('Order Items:', order.orderItems ? order.orderItems.length : 'MISSING');
      console.log('Order Items Details:', order.orderItems?.map(item => ({ 
        productName: item.product?.productName || item.productName, 
        quantity: item.quantity, 
        price: item.price 
      })));
      
      const pdfBuffer = await this.invoiceService.generateInvoice(order);
      return new StreamableFile(pdfBuffer);
    } catch (error) {
      console.error('Error in downloadInvoice:', error);
      throw error;
    }
  }

  @Get('test-pdf')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Test PDF generation' })
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="test.pdf"')
  async testPDF() {
    try {
      console.log('Testing PDF generation...');
      const pdfBuffer = this.invoiceService.generateTestPDF();
      console.log('Test PDF generated successfully');
      return pdfBuffer;
    } catch (error) {
      console.error('Error in test PDF:', error);
      throw error;
    }
  }
}
