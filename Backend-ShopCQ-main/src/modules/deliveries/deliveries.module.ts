import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';
import { Delivery } from './entities/delivery.entity';
import { Order } from '@/modules/orders/entities/order.entity';
import { DeliveryBoy } from '@/modules/delivery-boys/entities/delivery-boy.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Delivery, Order, DeliveryBoy])],
  controllers: [DeliveriesController],
  providers: [DeliveriesService],
  exports: [DeliveriesService],
})
export class DeliveriesModule {} 