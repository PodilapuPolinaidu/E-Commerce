import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminDashboardController } from './admin-dashboard.controller';
import { AdminDashboardService } from './admin-dashboard.service';
import { Order } from '../orders/entities/order.entity';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { DeliveryBoy } from '../delivery-boys/entities/delivery-boy.entity';
import { DeliveryBoyPayment } from '../delivery-boys/entities/delivery-boy-payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, User, Product, DeliveryBoy, DeliveryBoyPayment]),
  ],
  controllers: [AdminDashboardController],
  providers: [AdminDashboardService],
  exports: [AdminDashboardService],
})
export class AdminModule {} 