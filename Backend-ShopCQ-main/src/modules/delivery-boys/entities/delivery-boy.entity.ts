import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Order } from '@/modules/orders/entities/order.entity';
import { Delivery } from '@/modules/deliveries/entities/delivery.entity';
import { DeliveryBoyPayment } from '@/modules/delivery-boys/entities/delivery-boy-payment.entity';

export enum DeliveryBoyStatus {
  AVAILABLE = 'available',
  ASSIGNED = 'assigned',
  INACTIVE = 'inactive',
}

@Entity('delivery_boys')
export class DeliveryBoy {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 20, unique: true })
  phoneNumber: string;

  @Column({ length: 100, nullable: true, unique: true })
  email: string;

  @Column({ length: 200, nullable: true })
  passwordHash: string;

  @Column({ type: 'enum', enum: DeliveryBoyStatus, default: DeliveryBoyStatus.AVAILABLE })
  currentStatus: DeliveryBoyStatus;

  @Column({ type: 'text', nullable: true })
  location: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  walletBalance: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 10.00 })
  commissionRate: number; // Percentage commission per delivery

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalEarnings: number;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Order, (order) => order.deliveryBoy)
  orders: Order[];

  @OneToMany(() => Delivery, (delivery) => delivery.deliveryBoy)
  deliveries: Delivery[];

  @OneToMany(() => DeliveryBoyPayment, (payment) => payment.deliveryBoy)
  payments: DeliveryBoyPayment[];
} 