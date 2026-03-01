import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, LessThanOrEqual } from 'typeorm';
import { Order } from '../orders/entities/order.entity';
import { OrderStatus } from '@/common/enums/order-status.enum';
import { User } from '../users/entities/user.entity';
import { UserRole } from '@/common/enums/user-role.enum';
import { Product } from '../products/entities/product.entity';
import { DeliveryBoy } from '../delivery-boys/entities/delivery-boy.entity';
import { DeliveryBoyPayment, DeliveryBoyPaymentType, DeliveryBoyPaymentStatus } from '../delivery-boys/entities/delivery-boy-payment.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { parse as json2csv } from 'json2csv';
import PDFDocument from 'pdfkit';
import { Response } from 'express';

@Injectable()
export class AdminDashboardService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(DeliveryBoy)
    private deliveryBoyRepository: Repository<DeliveryBoy>,
    @InjectRepository(DeliveryBoyPayment)
    private paymentRepository: Repository<DeliveryBoyPayment>,
  ) {}

  async getDashboardOverview(): Promise<{
    totalOrders: number;
    totalRevenue: number;
    totalUsers: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    averageOrderValue: number;
    lowStockProducts: number;
  }> {
    const [
      totalOrders,
      totalRevenue,
      totalUsers,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      averageOrderValue,
      lowStockProducts,
    ] = await Promise.all([
      this.orderRepository.count(),
      this.orderRepository
        .createQueryBuilder('order')
        .select('SUM(order.totalAmount)', 'total')
        .where('order.status = :status', { status: OrderStatus.DELIVERED })
        .getRawOne()
        .then(result => parseFloat(result.total) || 0),
      this.userRepository.count({ where: { role: UserRole.USER } }),
      this.orderRepository.count({ where: { status: OrderStatus.PENDING } }),
      this.orderRepository.count({ where: { status: OrderStatus.DELIVERED } }),
      this.orderRepository.count({ where: { status: OrderStatus.CANCELLED } }),
      this.orderRepository
        .createQueryBuilder('order')
        .select('AVG(order.totalAmount)', 'average')
        .where('order.status = :status', { status: OrderStatus.DELIVERED })
        .getRawOne()
        .then(result => parseFloat(result.average) || 0),
      this.productRepository.count({ where: { stockQuantity: LessThan(10) } }),
    ]);

    return {
      totalOrders,
      totalRevenue,
      totalUsers,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      averageOrderValue,
      lowStockProducts,
    };
  }

  async getSalesSummaryByMonth(year: number = new Date().getFullYear()): Promise<{
    month: string;
    orders: number;
    revenue: number;
    averageOrderValue: number;
  }[]> {
    const months = [];
    for (let month = 1; month <= 12; month++) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);

      const [orders, revenue, averageOrderValue] = await Promise.all([
        this.orderRepository.count({
          where: {
            createdAt: Between(startDate, endDate),
            status: OrderStatus.DELIVERED,
          },
        }),
        this.orderRepository
          .createQueryBuilder('order')
          .select('SUM(order.totalAmount)', 'total')
          .where('order.createdAt BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
          })
          .andWhere('order.status = :status', { status: OrderStatus.DELIVERED })
          .getRawOne()
          .then(result => parseFloat(result.total) || 0),
        this.orderRepository
          .createQueryBuilder('order')
          .select('AVG(order.totalAmount)', 'average')
          .where('order.createdAt BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
          })
          .andWhere('order.status = :status', { status: OrderStatus.DELIVERED })
          .getRawOne()
          .then(result => parseFloat(result.average) || 0),
      ]);

      months.push({
        month: new Date(year, month - 1).toLocaleString('default', { month: 'long' }),
        orders,
        revenue,
        averageOrderValue,
      });
    }

    return months;
  }

  async getLowStockAlerts(threshold: number = 10): Promise<{
    products: Product[];
    total: number;
  }> {
    const [products, total] = await this.productRepository.findAndCount({
      where: { stockQuantity: LessThan(threshold) },
      order: { stockQuantity: 'ASC' },
      take: 20, // Limit to 20 products for dashboard
    });

    return { products, total };
  }

  async getRecentOrders(limit: number = 10): Promise<{
    orders: Order[];
    total: number;
  }> {
    const [orders, total] = await this.orderRepository.findAndCount({
      relations: ['user', 'orderItems'],
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return { orders, total };
  }

  async getTopSellingProducts(limit: number = 10): Promise<{
    productId: number;
    productName: string;
    totalSold: number;
    totalRevenue: number;
  }[]> {
    const result = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.orderItems', 'orderItem')
      .leftJoin('orderItem.product', 'product')
      .select([
        'product.id as productId',
        'product.productName as productName',
        'SUM(orderItem.quantity) as totalSold',
        'SUM(orderItem.totalPrice) as totalRevenue',
      ])
      .where('order.status = :status', { status: OrderStatus.DELIVERED })
      .groupBy('product.id')
      .orderBy('totalSold', 'DESC')
      .limit(limit)
      .getRawMany();

    return result.map(item => ({
      productId: parseInt(item.productId),
      productName: item.productName,
      totalSold: parseInt(item.totalSold),
      totalRevenue: parseFloat(item.totalRevenue),
    }));
  }

  async getOrderStatusDistribution(): Promise<{
    status: string;
    count: number;
    percentage: number;
  }[]> {
    const totalOrders = await this.orderRepository.count();
    
    const statuses = Object.values(OrderStatus);
    const distribution = await Promise.all(
      statuses.map(async (status: OrderStatus) => {
        const count = await this.orderRepository.count({ where: { status } });
        return {
          status: status as string,
          count,
          percentage: totalOrders > 0 ? (count / totalOrders) * 100 : 0,
        };
      })
    );

    return distribution;
  }

  async getRevenueByPeriod(
    period: 'daily' | 'weekly' | 'monthly' = 'monthly',
    limit: number = 12,
  ): Promise<{
    period: string;
    revenue: number;
    orders: number;
  }[]> {
    const now = new Date();
    const periods = [];

    for (let i = limit - 1; i >= 0; i--) {
      let startDate: Date;
      let endDate: Date;
      let periodLabel: string;

      switch (period) {
        case 'daily':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
          endDate = new Date(startDate);
          endDate.setHours(23, 59, 59);
          periodLabel = startDate.toLocaleDateString();
          break;
        case 'weekly':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (i * 7));
          endDate = new Date(startDate);
          endDate.setDate(endDate.getDate() + 6);
          endDate.setHours(23, 59, 59);
          periodLabel = `Week ${Math.ceil((now.getDate() - (i * 7)) / 7)}`;
          break;
        case 'monthly':
        default:
          startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
          endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
          periodLabel = startDate.toLocaleDateString('default', { month: 'short', year: 'numeric' });
          break;
      }

      const [revenue, orders] = await Promise.all([
        this.orderRepository
          .createQueryBuilder('order')
          .select('SUM(order.totalAmount)', 'total')
          .where('order.createdAt BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
          })
          .andWhere('order.status = :status', { status: OrderStatus.DELIVERED })
          .getRawOne()
          .then(result => parseFloat(result.total) || 0),
        this.orderRepository.count({
          where: {
            createdAt: Between(startDate, endDate),
            status: OrderStatus.DELIVERED,
          },
        }),
      ]);

      periods.push({
        period: periodLabel,
        revenue,
        orders,
      });
    }

    return periods;
  }

  async getUserGrowth(months: number = 12): Promise<{
    month: string;
    newUsers: number;
    totalUsers: number;
  }[]> {
    const now = new Date();
    const growth = [];

    for (let i = months - 1; i >= 0; i--) {
      const startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

      const [newUsers, totalUsers] = await Promise.all([
        this.userRepository.count({
          where: {
            createdAt: LessThanOrEqual(endDate),
            role: UserRole.USER,
          },
        }),
        this.userRepository.count({
          where: {
            createdAt: LessThanOrEqual(endDate),
            role: UserRole.USER,
          },
        }),
      ]);

      growth.push({
        month: startDate.toLocaleDateString('default', { month: 'short', year: 'numeric' }),
        newUsers,
        totalUsers,
      });
    }

    return growth;
  }

  async getOrdersReportByDate(
    startDate: Date,
    endDate: Date,
    status?: string,
  ) {
    const qb = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.orderItems', 'orderItems')
      .where('order.createdAt BETWEEN :start AND :end', { start: startDate, end: endDate });
    if (status) qb.andWhere('order.status = :status', { status });
    const orders = await qb.orderBy('order.createdAt', 'DESC').getMany();
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      totalOrders: orders.length,
      totalRevenue,
      orders,
    };
  }

  async exportOrdersReportCSV(
    startDate: Date,
    endDate: Date,
    status?: string,
  ): Promise<string> {
    const report = await this.getOrdersReportByDate(startDate, endDate, status);
    const fields = [
      { label: 'Order ID', value: 'id' },
      { label: 'User Name', value: row => row.user?.name },
      { label: 'User Email', value: row => row.user?.email },
      { label: 'Status', value: 'status' },
      { label: 'Total Amount', value: 'totalAmount' },
      { label: 'Created At', value: row => row.createdAt?.toISOString() },
      { label: 'Items', value: row => row.orderItems?.map(item => `${item.productName}:${item.quantity}`).join(';') },
    ];
    return require('json2csv').parse(report.orders, { fields });
  }

  async exportOrdersReportPDF(
    startDate: Date,
    endDate: Date,
    status: string | undefined,
    res: import('express').Response,
  ) {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument();
    const buffers: Buffer[] = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="test.pdf"');
      res.end(pdfData);
    });
    doc.fontSize(25).text('Hello, this is a test PDF!', 100, 100);
    doc.end();
  }

  async generateOrdersReportPDFBuffer(
    startDate: Date,
    endDate: Date,
    status: string | undefined
  ): Promise<Buffer> {
    const report = await this.getOrdersReportByDate(startDate, endDate, status);
    return new Promise((resolve, reject) => {
      try {
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({ margin: 30, size: 'A4' });
        const buffers: Buffer[] = [];
        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err) => reject(err));

        doc.fontSize(18).text('Orders Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`From: ${startDate.toISOString().slice(0,10)} To: ${endDate.toISOString().slice(0,10)}`);
        doc.text(`Total Orders: ${report.totalOrders}`);
        doc.text(`Total Revenue: ₹${report.totalRevenue.toFixed(2)}`);
        doc.moveDown();

        doc.font('Helvetica-Bold');
        doc.text('Order #', 50, doc.y, { continued: true });
        doc.text('User', 120, doc.y, { continued: true });
        doc.text('Amount', 250, doc.y, { continued: true });
        doc.text('Status', 320, doc.y, { continued: true });
        doc.text('Date', 400, doc.y);
        doc.font('Helvetica');

        if (report.orders && report.orders.length > 0) {
          report.orders.forEach(order => {
            doc.text(order.orderNumber || String(order.id), 50, doc.y, { continued: true });
            doc.text(order.user?.email || '', 120, doc.y, { continued: true });
            doc.text(`₹${order.totalAmount.toFixed(2)}`, 250, doc.y, { continued: true });
            doc.text(order.status, 320, doc.y, { continued: true });
            doc.text(order.createdAt?.toISOString().slice(0,10), 400, doc.y);
          });
        } else {
          doc.moveDown();
          doc.text('No orders found for the selected period.', { align: 'center' });
        }

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  async getDeliveryBoyPayments(
    page = 1,
    limit = 10,
    deliveryBoyId?: number,
    type?: string,
    status?: string,
  ): Promise<{
    payments: DeliveryBoyPayment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const whereClause: any = {};
    
    if (deliveryBoyId) whereClause.deliveryBoyId = deliveryBoyId;
    if (type) whereClause.type = type;
    if (status) whereClause.status = status;

    const [payments, total] = await this.paymentRepository.findAndCount({
      where: whereClause,
      relations: ['deliveryBoy', 'order'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      payments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDeliveryBoyPaymentStats(period: 'day' | 'week' | 'month' = 'month'): Promise<{
    totalPayments: number;
    totalAmount: number;
    totalCommissions: number;
    totalWithdrawals: number;
    pendingWithdrawals: number;
    periodStats: {
      period: string;
      payments: number;
      amount: number;
    }[];
  }> {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const [
      totalPayments,
      totalAmount,
      totalCommissions,
      totalWithdrawals,
      pendingWithdrawals,
    ] = await Promise.all([
      this.paymentRepository.count(),
      this.paymentRepository
        .createQueryBuilder('payment')
        .select('SUM(payment.amount)', 'total')
        .where('payment.status = :status', { status: DeliveryBoyPaymentStatus.COMPLETED })
        .getRawOne()
        .then(result => parseFloat(result.total) || 0),
      this.paymentRepository
        .createQueryBuilder('payment')
        .select('SUM(payment.amount)', 'total')
        .where('payment.type = :type', { type: DeliveryBoyPaymentType.COMMISSION })
        .andWhere('payment.status = :status', { status: DeliveryBoyPaymentStatus.COMPLETED })
        .getRawOne()
        .then(result => parseFloat(result.total) || 0),
      this.paymentRepository
        .createQueryBuilder('payment')
        .select('SUM(payment.amount)', 'total')
        .where('payment.type = :type', { type: DeliveryBoyPaymentType.WITHDRAWAL })
        .andWhere('payment.status = :status', { status: DeliveryBoyPaymentStatus.COMPLETED })
        .getRawOne()
        .then(result => parseFloat(result.total) || 0),
      this.paymentRepository
        .createQueryBuilder('payment')
        .select('SUM(payment.amount)', 'total')
        .where('payment.type = :type', { type: DeliveryBoyPaymentType.WITHDRAWAL })
        .andWhere('payment.status = :status', { status: DeliveryBoyPaymentStatus.PENDING })
        .getRawOne()
        .then(result => parseFloat(result.total) || 0),
    ]);

    // Simple period stats
    const periodStats = [
      {
        period: 'This Month',
        payments: totalPayments,
        amount: totalAmount,
      }
    ];

    return {
      totalPayments,
      totalAmount,
      totalCommissions,
      totalWithdrawals,
      pendingWithdrawals,
      periodStats,
    };
  }

  async getPendingWithdrawals(
    page = 1,
    limit = 10,
  ): Promise<{
    withdrawals: DeliveryBoyPayment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const [withdrawals, total] = await this.paymentRepository.findAndCount({
      where: {
        type: DeliveryBoyPaymentType.WITHDRAWAL,
        status: DeliveryBoyPaymentStatus.PENDING,
      },
      relations: ['deliveryBoy'],
      order: { createdAt: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      withdrawals,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async approveWithdrawal(id: number): Promise<DeliveryBoyPayment> {
    const payment = await this.paymentRepository.findOne({
      where: { id, type: DeliveryBoyPaymentType.WITHDRAWAL },
      relations: ['deliveryBoy'],
    });

    if (!payment) {
      throw new NotFoundException('Withdrawal request not found');
    }

    if (payment.status !== DeliveryBoyPaymentStatus.PENDING) {
      throw new BadRequestException('Withdrawal request is not pending');
    }

    payment.status = DeliveryBoyPaymentStatus.COMPLETED;
    payment.processedAt = new Date();
    payment.description += ' - Approved by admin';

    return this.paymentRepository.save(payment);
  }

  async rejectWithdrawal(id: number, reason: string): Promise<DeliveryBoyPayment> {
    const payment = await this.paymentRepository.findOne({
      where: { id, type: DeliveryBoyPaymentType.WITHDRAWAL },
      relations: ['deliveryBoy'],
    });

    if (!payment) {
      throw new NotFoundException('Withdrawal request not found');
    }

    if (payment.status !== DeliveryBoyPaymentStatus.PENDING) {
      throw new BadRequestException('Withdrawal request is not pending');
    }

    // Refund the amount back to wallet
    const deliveryBoy = payment.deliveryBoy;
    deliveryBoy.walletBalance += payment.amount;
    await this.deliveryBoyRepository.save(deliveryBoy);

    payment.status = DeliveryBoyPaymentStatus.CANCELLED;
    payment.processedAt = new Date();
    payment.notes = `Rejected: ${reason}`;

    return this.paymentRepository.save(payment);
  }

  async updateCommissionRate(id: number, commissionRate: number): Promise<DeliveryBoy> {
    const deliveryBoy = await this.deliveryBoyRepository.findOne({ where: { id } });
    
    if (!deliveryBoy) {
      throw new NotFoundException('Delivery boy not found');
    }

    if (commissionRate < 0 || commissionRate > 100) {
      throw new BadRequestException('Commission rate must be between 0 and 100');
    }

    deliveryBoy.commissionRate = commissionRate;
    return this.deliveryBoyRepository.save(deliveryBoy);
  }

  async addBonus(id: number, amount: number, description: string): Promise<DeliveryBoyPayment> {
    const deliveryBoy = await this.deliveryBoyRepository.findOne({ where: { id } });
    
    if (!deliveryBoy) {
      throw new NotFoundException('Delivery boy not found');
    }

    if (amount <= 0) {
      throw new BadRequestException('Bonus amount must be greater than 0');
    }

    // Create bonus payment
    const payment = this.paymentRepository.create({
      deliveryBoyId: id,
      amount,
      type: DeliveryBoyPaymentType.BONUS,
      status: DeliveryBoyPaymentStatus.COMPLETED,
      description: `Bonus: ${description}`,
      processedAt: new Date(),
    });

    // Add to wallet balance and total earnings
    deliveryBoy.walletBalance += amount;
    deliveryBoy.totalEarnings += amount;
    await this.deliveryBoyRepository.save(deliveryBoy);

    return this.paymentRepository.save(payment);
  }

  async addPenalty(id: number, amount: number, description: string): Promise<DeliveryBoyPayment> {
    const deliveryBoy = await this.deliveryBoyRepository.findOne({ where: { id } });
    
    if (!deliveryBoy) {
      throw new NotFoundException('Delivery boy not found');
    }

    if (amount <= 0) {
      throw new BadRequestException('Penalty amount must be greater than 0');
    }

    if (amount > deliveryBoy.walletBalance) {
      throw new BadRequestException('Penalty amount exceeds wallet balance');
    }

    // Create penalty payment
    const payment = this.paymentRepository.create({
      deliveryBoyId: id,
      amount: -amount, // Negative amount for penalty
      type: DeliveryBoyPaymentType.PENALTY,
      status: DeliveryBoyPaymentStatus.COMPLETED,
      description: `Penalty: ${description}`,
      processedAt: new Date(),
    });

    // Deduct from wallet balance
    deliveryBoy.walletBalance -= amount;
    await this.deliveryBoyRepository.save(deliveryBoy);

    return this.paymentRepository.save(payment);
  }
} 