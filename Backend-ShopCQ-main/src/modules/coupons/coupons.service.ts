import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coupon } from './entities/coupon.entity';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { ValidateCouponDto } from './dto/validate-coupon.dto';
import { CouponType } from '@/common/enums/coupon-type.enum';
import { User } from '../users/entities/user.entity';
import { Order } from '../orders/entities/order.entity';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private couponRepository: Repository<Coupon>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async create(createCouponDto: CreateCouponDto): Promise<Coupon> {
    // Check if coupon code already exists
    const existingCoupon = await this.couponRepository.findOne({
      where: { code: createCouponDto.code.toUpperCase() },
    });

    if (existingCoupon) {
      throw new ConflictException('Coupon code already exists');
    }

    // Validate date range
    if (createCouponDto.validFrom && createCouponDto.validUntil) {
      const validFrom = new Date(createCouponDto.validFrom);
      const validUntil = new Date(createCouponDto.validUntil);
      
      if (validFrom >= validUntil) {
        throw new BadRequestException('Valid from date must be before valid until date');
      }
    }

    // Validate percentage coupon value
    if (createCouponDto.type === CouponType.PERCENTAGE && createCouponDto.value > 100) {
      throw new BadRequestException('Percentage discount cannot exceed 100%');
    }

    const coupon = this.couponRepository.create({
      ...createCouponDto,
      code: createCouponDto.code.toUpperCase(),
      validFrom: createCouponDto.validFrom ? new Date(createCouponDto.validFrom) : null,
      validUntil: createCouponDto.validUntil ? new Date(createCouponDto.validUntil) : null,
    });

    return await this.couponRepository.save(coupon);
  }

  async findAll(page = 1, limit = 10, isActive?: boolean): Promise<{
    coupons: Coupon[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const whereClause = isActive !== undefined ? { isActive } : {};
    
    const [coupons, total] = await this.couponRepository.findAndCount({
      where: whereClause,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      coupons,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({
      where: { id },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    return coupon;
  }

  async findByCode(code: string): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    return coupon;
  }

  async update(id: number, updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    const coupon = await this.findOne(id);

    // Check if code is being updated and if it already exists
    if (updateCouponDto.code && updateCouponDto.code !== coupon.code) {
      const existingCoupon = await this.couponRepository.findOne({
        where: { code: updateCouponDto.code.toUpperCase() },
      });

      if (existingCoupon) {
        throw new ConflictException('Coupon code already exists');
      }
    }

    // Validate date range if both dates are provided
    if (updateCouponDto.validFrom && updateCouponDto.validUntil) {
      const validFrom = new Date(updateCouponDto.validFrom);
      const validUntil = new Date(updateCouponDto.validUntil);
      
      if (validFrom >= validUntil) {
        throw new BadRequestException('Valid from date must be before valid until date');
      }
    }

    // Validate percentage coupon value
    if (updateCouponDto.type === CouponType.PERCENTAGE && updateCouponDto.value > 100) {
      throw new BadRequestException('Percentage discount cannot exceed 100%');
    }

    // Update coupon
    Object.assign(coupon, {
      ...updateCouponDto,
      code: updateCouponDto.code ? updateCouponDto.code.toUpperCase() : coupon.code,
      validFrom: updateCouponDto.validFrom ? new Date(updateCouponDto.validFrom) : coupon.validFrom,
      validUntil: updateCouponDto.validUntil ? new Date(updateCouponDto.validUntil) : coupon.validUntil,
    });

    return await this.couponRepository.save(coupon);
  }

  async remove(id: number): Promise<{ message: string }> {
    const coupon = await this.findOne(id);
    
    // Check if coupon has been used
    if (coupon.usedCount > 0) {
      throw new BadRequestException('Cannot delete coupon that has been used');
    }

    await this.couponRepository.remove(coupon);
    return { message: 'Coupon deleted successfully' };
  }

  async validateCoupon(validateCouponDto: ValidateCouponDto): Promise<{
    isValid: boolean;
    coupon?: Coupon;
    discount?: number;
    message: string;
  }> {
    try {
      const coupon = await this.findByCode(validateCouponDto.code);
      
      // Check if coupon is active
      if (!coupon.isActive) {
        return {
          isValid: false,
          message: 'Coupon is inactive',
        };
      }

      // Check validity period
      const now = new Date();
      if (coupon.validFrom && now < coupon.validFrom) {
        return {
          isValid: false,
          message: 'Coupon is not yet valid',
        };
      }

      if (coupon.validUntil && now > coupon.validUntil) {
        return {
          isValid: false,
          message: 'Coupon has expired',
        };
      }

      // Check usage limit
      if (coupon.usedCount >= coupon.usageLimit) {
        return {
          isValid: false,
          message: 'Coupon usage limit exceeded',
        };
      }

      // Check minimum order amount
      if (coupon.minOrderAmount && validateCouponDto.orderAmount < coupon.minOrderAmount) {
        return {
          isValid: false,
          message: `Minimum order amount of $${coupon.minOrderAmount} required`,
        };
      }

      // Check first-time user restriction
      if (coupon.isFirstTimeOnly && validateCouponDto.userId) {
        const userOrderCount = await this.orderRepository.count({
          where: { userId: validateCouponDto.userId },
        });

        if (userOrderCount > 0) {
          return {
            isValid: false,
            message: 'Coupon is for first-time users only',
          };
        }
      }

      // Calculate discount
      const discount = coupon.calculateDiscount(validateCouponDto.orderAmount);

      return {
        isValid: true,
        coupon,
        discount,
        message: 'Coupon is valid',
      };
    } catch (error) {
      return {
        isValid: false,
        message: error.message || 'Invalid coupon code',
      };
    }
  }

  async incrementUsage(id: number): Promise<void> {
    await this.couponRepository
      .createQueryBuilder()
      .update(Coupon)
      .set({ usedCount: () => 'usedCount + 1' })
      .where('id = :id', { id })
      .execute();
  }

  async getCouponStatistics(): Promise<{
    totalCoupons: number;
    activeCoupons: number;
    expiredCoupons: number;
    totalUsage: number;
    averageUsage: number;
  }> {
    const [
      totalCoupons,
      activeCoupons,
      expiredCoupons,
      totalUsage,
      averageUsage,
    ] = await Promise.all([
      this.couponRepository.count(),
      this.couponRepository.count({ where: { isActive: true } }),
      this.couponRepository
        .createQueryBuilder('coupon')
        .where('coupon.validUntil < :now', { now: new Date() })
        .getCount(),
      this.couponRepository
        .createQueryBuilder('coupon')
        .select('SUM(coupon.usedCount)', 'total')
        .getRawOne()
        .then(result => parseInt(result.total) || 0),
      this.couponRepository
        .createQueryBuilder('coupon')
        .select('AVG(coupon.usedCount)', 'average')
        .getRawOne()
        .then(result => parseFloat(result.average) || 0),
    ]);

    return {
      totalCoupons,
      activeCoupons,
      expiredCoupons,
      totalUsage,
      averageUsage,
    };
  }

  async toggleActive(id: number): Promise<Coupon> {
    const coupon = await this.findOne(id);
    coupon.isActive = !coupon.isActive;
    return await this.couponRepository.save(coupon);
  }

  async getActiveCoupons(): Promise<Coupon[]> {
    const now = new Date();
    
    return await this.couponRepository
      .createQueryBuilder('coupon')
      .where('coupon.isActive = :isActive', { isActive: true })
      .andWhere('(coupon.validFrom IS NULL OR coupon.validFrom <= :now)', { now })
      .andWhere('(coupon.validUntil IS NULL OR coupon.validUntil >= :now)', { now })
      .andWhere('coupon.usedCount < coupon.usageLimit')
      .orderBy('coupon.createdAt', 'DESC')
      .getMany();
  }
} 