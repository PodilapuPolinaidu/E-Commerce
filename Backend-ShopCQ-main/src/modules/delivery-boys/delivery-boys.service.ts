import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryBoy, DeliveryBoyStatus } from './entities/delivery-boy.entity';
import { DeliveryBoyPayment, DeliveryBoyPaymentType, DeliveryBoyPaymentStatus } from './entities/delivery-boy-payment.entity';
import { CreateDeliveryBoyDto } from './dto/create-delivery-boy.dto';
import { UpdateDeliveryBoyDto } from './dto/update-delivery-boy.dto';
import { DeliveryLoginDto } from './dto/delivery-login.dto';
import { WithdrawEarningsDto } from './dto/withdraw-earnings.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class DeliveryBoysService {
  constructor(
    @InjectRepository(DeliveryBoy)
    private deliveryBoyRepo: Repository<DeliveryBoy>,
    @InjectRepository(DeliveryBoyPayment)
    private paymentRepo: Repository<DeliveryBoyPayment>,
    private jwtService: JwtService,
  ) {}

  async create(dto: CreateDeliveryBoyDto): Promise<DeliveryBoy> {
    const exists = await this.deliveryBoyRepo.findOne({ where: { phoneNumber: dto.phoneNumber } });
    if (exists) throw new BadRequestException('Phone number already exists');
    const deliveryBoy = this.deliveryBoyRepo.create({
      ...dto,
      passwordHash: dto.password ? await bcrypt.hash(dto.password, 10) : undefined,
    });
    return this.deliveryBoyRepo.save(deliveryBoy);
  }

  async findAll(): Promise<DeliveryBoy[]> {
    return this.deliveryBoyRepo.find();
  }

  async findOne(id: number): Promise<DeliveryBoy> {
    const boy = await this.deliveryBoyRepo.findOne({ where: { id } });
    if (!boy) throw new NotFoundException('Delivery boy not found');
    return boy;
  }

  async update(id: number, dto: UpdateDeliveryBoyDto): Promise<DeliveryBoy> {
    const boy = await this.findOne(id);
    if (dto.password) {
      boy.passwordHash = await bcrypt.hash(dto.password, 10);
    }
    Object.assign(boy, dto);
    return this.deliveryBoyRepo.save(boy);
  }

  async remove(id: number): Promise<void> {
    const boy = await this.findOne(id);
    await this.deliveryBoyRepo.remove(boy);
  }

  async login(dto: DeliveryLoginDto): Promise<{ token: string; deliveryBoy: DeliveryBoy }> {
    const boy = await this.deliveryBoyRepo.findOne({ where: { phoneNumber: dto.phoneNumber } });
    if (!boy || !boy.passwordHash) throw new UnauthorizedException('Invalid credentials');
    const valid = await bcrypt.compare(dto.password, boy.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    // Generate JWT token with required payload
    const payload = {
      sub: boy.id,
      email: boy.email,
      role: 'DELIVERY_BOY',
      name: boy.name,
      phoneNumber: boy.phoneNumber,
    };
    const token = this.jwtService.sign(payload);

    return { token, deliveryBoy: boy };
  }

  async updateLocation(id: number, latitude: number, longitude: number): Promise<DeliveryBoy> {
    const boy = await this.findOne(id);
    boy.location = JSON.stringify({ latitude, longitude });
    return this.deliveryBoyRepo.save(boy);
  }

  async getLocation(id: number): Promise<{ latitude: number; longitude: number } | null> {
    const boy = await this.findOne(id);
    if (!boy.location) return null;
    try {
      return JSON.parse(boy.location);
    } catch {
      return null;
    }
  }

  async updateStatus(id: number, status: DeliveryBoyStatus): Promise<DeliveryBoy> {
    const boy = await this.findOne(id);
    boy.currentStatus = status;
    return this.deliveryBoyRepo.save(boy);
  }

  async getEarnings(id: number, period: 'day' | 'week' | 'month' = 'month'): Promise<{
    totalEarnings: number;
    periodEarnings: number;
    period: string;
    deliveredOrders: number;
    averagePerOrder: number;
  }> {
    const boy = await this.findOne(id);
    
    // Calculate date range based on period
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

    // Placeholder implementation - replace with actual payment calculation logic
    const totalEarnings = 0; // Calculate from delivered orders
    const periodEarnings = 0; // Calculate from delivered orders in period
    const deliveredOrders = 0; // Count delivered orders
    const averagePerOrder = deliveredOrders > 0 ? totalEarnings / deliveredOrders : 0;

    return {
      totalEarnings,
      periodEarnings,
      period,
      deliveredOrders,
      averagePerOrder,
    };
  }

  async getPayments(id: number, page = 1, limit = 10): Promise<{
    payments: DeliveryBoyPayment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const [payments, total] = await this.paymentRepo.findAndCount({
      where: { deliveryBoyId: id },
      relations: ['order'],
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

  async withdrawEarnings(id: number, dto: WithdrawEarningsDto): Promise<DeliveryBoyPayment> {
    const boy = await this.findOne(id);
    
    if (dto.amount > boy.walletBalance) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    if (dto.amount <= 0) {
      throw new BadRequestException('Withdrawal amount must be greater than 0');
    }

    // Create withdrawal payment record
    const payment = this.paymentRepo.create({
      deliveryBoyId: id,
      amount: dto.amount,
      type: DeliveryBoyPaymentType.WITHDRAWAL,
      status: DeliveryBoyPaymentStatus.PENDING,
      paymentMethod: dto.paymentMethod,
      description: `Withdrawal request for ${dto.amount}`,
      notes: dto.notes,
    });

    // Deduct from wallet balance
    boy.walletBalance -= dto.amount;
    await this.deliveryBoyRepo.save(boy);

    return this.paymentRepo.save(payment);
  }

  async processCommission(orderId: number, deliveryBoyId: number, orderAmount: number): Promise<void> {
    const boy = await this.findOne(deliveryBoyId);
    
    // Calculate commission (default 10% of order amount)
    const commissionAmount = (orderAmount * boy.commissionRate) / 100;
    
    // Create commission payment
    const payment = this.paymentRepo.create({
      deliveryBoyId,
      orderId,
      amount: commissionAmount,
      type: DeliveryBoyPaymentType.COMMISSION,
      status: DeliveryBoyPaymentStatus.COMPLETED,
      description: `Commission for order #${orderId}`,
      processedAt: new Date(),
    });

    // Add to wallet balance and total earnings
    boy.walletBalance += commissionAmount;
    boy.totalEarnings += commissionAmount;
    await this.deliveryBoyRepo.save(boy);

    await this.paymentRepo.save(payment);
  }
} 