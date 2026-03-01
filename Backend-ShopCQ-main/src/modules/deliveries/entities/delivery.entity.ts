import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { DeliveryBoy } from '@/modules/delivery-boys/entities/delivery-boy.entity';
import { Order } from '@/modules/orders/entities/order.entity';

export enum DeliveryStatus {
  ASSIGNED = 'assigned',
  PICKED_UP = 'picked_up',
  ON_THE_WAY = 'on_the_way',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Entity('deliveries')
export class Delivery {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  orderId: number;

  @Column({ type: 'int' })
  deliveryBoyId: number;

  @Column({ type: 'enum', enum: DeliveryStatus, default: DeliveryStatus.ASSIGNED })
  status: DeliveryStatus;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  pickupLatitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  pickupLongitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  deliveryLatitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  deliveryLongitude: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'datetime', nullable: true })
  assignedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  pickedUpAt: Date;

  @Column({ type: 'datetime', nullable: true })
  deliveredAt: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  deliveryFee: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => DeliveryBoy, (deliveryBoy) => deliveryBoy.deliveries)
  @JoinColumn({ name: 'deliveryBoyId' })
  deliveryBoy: DeliveryBoy;

  @ManyToOne(() => Order, (order) => order.deliveries)
  @JoinColumn({ name: 'orderId' })
  order: Order;
} 