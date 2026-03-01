import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CouponType } from '@/common/enums/coupon-type.enum';

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  code: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: CouponType,
    default: CouponType.PERCENTAGE,
  })
  type: CouponType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  minOrderAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  maxDiscountAmount: number;

  @Column({ default: 1 })
  usageLimit: number;

  @Column({ default: 0 })
  usedCount: number;

  @Column({ nullable: true })
  validFrom: Date;

  @Column({ nullable: true })
  validUntil: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isFirstTimeOnly: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Virtual properties
  get isValid(): boolean {
    const now = new Date();
    return (
      this.isActive &&
      (!this.validFrom || now >= this.validFrom) &&
      (!this.validUntil || now <= this.validUntil) &&
      this.usedCount < this.usageLimit
    );
  }

  get remainingUses(): number {
    return Math.max(0, this.usageLimit - this.usedCount);
  }

  calculateDiscount(orderAmount: number): number {
    if (!this.isValid || orderAmount < (this.minOrderAmount || 0)) {
      return 0;
    }

    let discount = 0;
    if (this.type === CouponType.PERCENTAGE) {
      discount = (orderAmount * this.value) / 100;
    } else {
      discount = this.value;
    }

    if (this.maxDiscountAmount) {
      discount = Math.min(discount, this.maxDiscountAmount);
    }

    return Math.min(discount, orderAmount);
  }
} 