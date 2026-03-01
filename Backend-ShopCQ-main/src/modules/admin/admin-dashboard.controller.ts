import {
  Controller,
  Get,
  Query,
  UseGuards,
  ParseIntPipe,
  Res,
  Param,
  Patch,
  Body,
  Post,
  Header,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { AdminDashboardService } from './admin-dashboard.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';
import { Response } from 'express';

@ApiTags('admin-dashboard')
@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
export class AdminDashboardController {
  constructor(private readonly adminDashboardService: AdminDashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get dashboard overview statistics' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard overview retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalOrders: { type: 'number' },
        totalRevenue: { type: 'number' },
        totalUsers: { type: 'number' },
        pendingOrders: { type: 'number' },
        completedOrders: { type: 'number' },
        cancelledOrders: { type: 'number' },
        averageOrderValue: { type: 'number' },
        lowStockProducts: { type: 'number' },
      },
    },
  })
  async getDashboardOverview() {
    return await this.adminDashboardService.getDashboardOverview();
  }

  @Get('sales-summary')
  @ApiOperation({ summary: 'Get sales summary by month' })
  @ApiQuery({ name: 'year', required: false, description: 'Year for sales summary', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Sales summary retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          month: { type: 'string' },
          orders: { type: 'number' },
          revenue: { type: 'number' },
          averageOrderValue: { type: 'number' },
        },
      },
    },
  })
  async getSalesSummaryByMonth(
    @Query('year') year?: number,
  ) {
    return await this.adminDashboardService.getSalesSummaryByMonth(year);
  }

  @Get('low-stock-alerts')
  @ApiOperation({ summary: 'Get low stock product alerts' })
  @ApiQuery({ name: 'threshold', required: false, description: 'Stock threshold for alerts', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Low stock alerts retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        products: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
        total: { type: 'number' },
      },
    },
  })
  async getLowStockAlerts(
    @Query('threshold') threshold = 10,
  ) {
    return await this.adminDashboardService.getLowStockAlerts(threshold);
  }

  @Get('recent-orders')
  @ApiOperation({ summary: 'Get recent orders list' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of recent orders', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Recent orders retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        orders: { type: 'array', items: { $ref: '#/components/schemas/Order' } },
        total: { type: 'number' },
      },
    },
  })
  async getRecentOrders(
    @Query('limit') limit = 10,
  ) {
    return await this.adminDashboardService.getRecentOrders(limit);
  }

  @Get('top-selling-products')
  @ApiOperation({ summary: 'Get top selling products' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of top products', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Top selling products retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          productId: { type: 'number' },
          productName: { type: 'string' },
          totalSold: { type: 'number' },
          totalRevenue: { type: 'number' },
        },
      },
    },
  })
  async getTopSellingProducts(
    @Query('limit') limit = 10,
  ) {
    return await this.adminDashboardService.getTopSellingProducts(limit);
  }

  @Get('order-status-distribution')
  @ApiOperation({ summary: 'Get order status distribution' })
  @ApiResponse({
    status: 200,
    description: 'Order status distribution retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          count: { type: 'number' },
          percentage: { type: 'number' },
        },
      },
    },
  })
  async getOrderStatusDistribution() {
    return await this.adminDashboardService.getOrderStatusDistribution();
  }

  @Get('revenue-by-period')
  @ApiOperation({ summary: 'Get revenue by period (daily/weekly/monthly)' })
  @ApiQuery({ name: 'period', required: false, description: 'Period type', enum: ['daily', 'weekly', 'monthly'] })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of periods', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Revenue by period retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          period: { type: 'string' },
          revenue: { type: 'number' },
          orders: { type: 'number' },
        },
      },
    },
  })
  async getRevenueByPeriod(
    @Query('period') period: 'daily' | 'weekly' | 'monthly' = 'monthly',
    @Query('limit') limit = 12,
  ) {
    return await this.adminDashboardService.getRevenueByPeriod(period, limit);
  }

  @Get('user-growth')
  @ApiOperation({ summary: 'Get user growth statistics' })
  @ApiQuery({ name: 'months', required: false, description: 'Number of months to analyze', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'User growth statistics retrieved successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          month: { type: 'string' },
          newUsers: { type: 'number' },
          totalUsers: { type: 'number' },
        },
      },
    },
  })
  async getUserGrowth(
    @Query('months') months = 12,
  ) {
    return await this.adminDashboardService.getUserGrowth(months);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get comprehensive analytics data' })
  @ApiResponse({
    status: 200,
    description: 'Comprehensive analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        overview: { type: 'object' },
        salesSummary: { type: 'array' },
        lowStockAlerts: { type: 'object' },
        recentOrders: { type: 'object' },
        topSellingProducts: { type: 'array' },
        orderStatusDistribution: { type: 'array' },
        revenueByPeriod: { type: 'array' },
        userGrowth: { type: 'array' },
      },
    },
  })
  async getComprehensiveAnalytics() {
    const [
      overview,
      salesSummary,
      lowStockAlerts,
      recentOrders,
      topSellingProducts,
      orderStatusDistribution,
      revenueByPeriod,
      userGrowth,
    ] = await Promise.all([
      this.adminDashboardService.getDashboardOverview(),
      this.adminDashboardService.getSalesSummaryByMonth(),
      this.adminDashboardService.getLowStockAlerts(),
      this.adminDashboardService.getRecentOrders(),
      this.adminDashboardService.getTopSellingProducts(),
      this.adminDashboardService.getOrderStatusDistribution(),
      this.adminDashboardService.getRevenueByPeriod(),
      this.adminDashboardService.getUserGrowth(),
    ]);

    return {
      overview,
      salesSummary,
      lowStockAlerts,
      recentOrders,
      topSellingProducts,
      orderStatusDistribution,
      revenueByPeriod,
      userGrowth,
    };
  }

  @Get('report/orders')
  @ApiOperation({ summary: 'Get orders & sales report by date' })
  @ApiQuery({ name: 'startDate', required: true, type: 'string', description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: true, type: 'string', description: 'End date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'status', required: false, type: 'string', description: 'Order status' })
  @ApiResponse({ status: 200, description: 'Orders report retrieved successfully' })
  async getOrdersReportByDate(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('status') status?: string,
  ) {
    return this.adminDashboardService.getOrdersReportByDate(new Date(startDate), new Date(endDate), status);
  }

  @Get('report/orders/csv')
  @ApiOperation({ summary: 'Export orders report to CSV' })
  @ApiQuery({ name: 'startDate', required: true, type: 'string', description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: true, type: 'string', description: 'End date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'status', required: false, type: 'string', description: 'Order status' })
  @ApiResponse({ status: 200, description: 'CSV file' })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="orders-report.csv"')
  async exportOrdersReportCSV(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('status') status = ''
  ) {
    const csv = await this.adminDashboardService.exportOrdersReportCSV(
      new Date(startDate),
      new Date(endDate),
      status || undefined
    );
    return csv;
  }

  @Get('report/orders/pdf')
  @ApiOperation({ summary: 'Export orders report to PDF' })
  @ApiQuery({ name: 'startDate', required: true, type: 'string', description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: true, type: 'string', description: 'End date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'status', required: false, type: 'string', description: 'Order status' })
  @ApiResponse({ status: 200, description: 'PDF file' })
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename="orders-report.pdf"')
  async exportOrdersReportPDF(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('status') status = ''
  ) {
    const pdfBuffer = await this.adminDashboardService.generateOrdersReportPDFBuffer(
      new Date(startDate),
      new Date(endDate),
      status || undefined
    );
    return pdfBuffer;
  }

  @Get('delivery-boy-payments')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all delivery boy payments (admin only)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  @ApiQuery({ name: 'deliveryBoyId', required: false, description: 'Filter by delivery boy ID', type: 'number' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by payment type', type: 'string' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by payment status', type: 'string' })
  async getDeliveryBoyPayments(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('deliveryBoyId') deliveryBoyId?: number,
    @Query('type') type?: string,
    @Query('status') status?: string,
  ) {
    return await this.adminDashboardService.getDeliveryBoyPayments(page, limit, deliveryBoyId, type, status);
  }

  @Get('delivery-boy-payments/stats')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get delivery boy payment statistics (admin only)' })
  @ApiQuery({ name: 'period', required: false, description: 'Period for stats (day/week/month)', type: 'string' })
  async getDeliveryBoyPaymentStats(
    @Query('period') period: 'day' | 'week' | 'month' = 'month',
  ) {
    return await this.adminDashboardService.getDeliveryBoyPaymentStats(period);
  }

  @Get('delivery-boy-payments/withdrawals')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get pending withdrawal requests (admin only)' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number', type: 'number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page', type: 'number' })
  async getPendingWithdrawals(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return await this.adminDashboardService.getPendingWithdrawals(page, limit);
  }

  @Patch('delivery-boy-payments/:id/approve')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Approve withdrawal request (admin only)' })
  @ApiParam({ name: 'id', description: 'Payment ID' })
  async approveWithdrawal(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.adminDashboardService.approveWithdrawal(id);
  }

  @Patch('delivery-boy-payments/:id/reject')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Reject withdrawal request (admin only)' })
  @ApiParam({ name: 'id', description: 'Payment ID' })
  async rejectWithdrawal(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { reason: string },
  ) {
    return await this.adminDashboardService.rejectWithdrawal(id, dto.reason);
  }

  @Patch('delivery-boys/:id/commission-rate')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update delivery boy commission rate (admin only)' })
  @ApiParam({ name: 'id', description: 'Delivery boy ID' })
  async updateCommissionRate(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { commissionRate: number },
  ) {
    return await this.adminDashboardService.updateCommissionRate(id, dto.commissionRate);
  }

  @Post('delivery-boys/:id/bonus')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Add bonus payment to delivery boy (admin only)' })
  @ApiParam({ name: 'id', description: 'Delivery boy ID' })
  async addBonus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { amount: number; description: string },
  ) {
    return await this.adminDashboardService.addBonus(id, dto.amount, dto.description);
  }

  @Post('delivery-boys/:id/penalty')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Add penalty to delivery boy (admin only)' })
  @ApiParam({ name: 'id', description: 'Delivery boy ID' })
  async addPenalty(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { amount: number; description: string },
  ) {
    return await this.adminDashboardService.addPenalty(id, dto.amount, dto.description);
  }
} 