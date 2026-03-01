import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryBoy } from './entities/delivery-boy.entity';
import { DeliveryBoyPayment } from './entities/delivery-boy-payment.entity';
import { DeliveryBoysService } from './delivery-boys.service';
import { DeliveryBoysController } from './delivery-boys.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([DeliveryBoy, DeliveryBoyPayment]), AuthModule],
  providers: [DeliveryBoysService],
  controllers: [DeliveryBoysController],
  exports: [DeliveryBoysService],
})
export class DeliveryBoysModule {} 