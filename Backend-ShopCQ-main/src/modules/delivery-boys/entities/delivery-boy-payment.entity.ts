import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { DeliveryBoy } from './delivery-boy.entity';
import { Order } from '@/modules/orders/entities/order.entity';

export enum DeliveryBoyPaymentType {
  COMMISSION = 'COMMISSION',
  WITHDRAWAL = 'WITHDRAWAL',
  BONUS = 'BONUS',
  PENALTY = 'PENALTY',
}

export enum DeliveryBoyPaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

@Entity('delivery_boy_payments')
export class DeliveryBoyPayment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  deliveryBoyId: number;

  @Column({ nullable: true })
  orderId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: DeliveryBoyPaymentType,
    default: DeliveryBoyPaymentType.COMMISSION,
  })
  type: DeliveryBoyPaymentType;

  @Column({
    type: 'enum',
    enum: DeliveryBoyPaymentStatus,
    default: DeliveryBoyPaymentStatus.PENDING,
  })
  status: DeliveryBoyPaymentStatus;

  @Column({ length: 200, nullable: true })
  transactionId: string;

  @Column({ length: 500, nullable: true })
  paymentMethod: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ nullable: true })
  processedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => DeliveryBoy, (deliveryBoy) => deliveryBoy.payments)
  @JoinColumn({ name: 'deliveryBoyId' })
  deliveryBoy: DeliveryBoy;

  @ManyToOne(() => Order, { nullable: true })
  @JoinColumn({ name: 'orderId' })
  order: Order;
} 