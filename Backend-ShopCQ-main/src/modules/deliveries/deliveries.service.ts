import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Delivery, DeliveryStatus } from './entities/delivery.entity';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto';
import { UpdateDeliveryLocationDto } from './dto/update-delivery-location.dto';
import { Order } from '@/modules/orders/entities/order.entity';
import { DeliveryBoy } from '@/modules/delivery-boys/entities/delivery-boy.entity';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectRepository(Delivery)
    private deliveryRepo: Repository<Delivery>,
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    @InjectRepository(DeliveryBoy)
    private deliveryBoyRepo: Repository<DeliveryBoy>,
  ) {}

  async create(dto: CreateDeliveryDto): Promise<Delivery> {
    // Check if order exists
    const order = await this.orderRepo.findOne({ where: { id: dto.orderId } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Check if delivery boy exists
    const deliveryBoy = await this.deliveryBoyRepo.findOne({ where: { id: dto.deliveryBoyId } });
    if (!deliveryBoy) {
      throw new NotFoundException('Delivery boy not found');
    }

    // Check if delivery already exists for this order
    const existingDelivery = await this.deliveryRepo.findOne({ where: { orderId: dto.orderId } });
    if (existingDelivery) {
      throw new BadRequestException('Delivery already exists for this order');
    }

    const delivery = this.deliveryRepo.create({
      ...dto,
      assignedAt: new Date(),
    });

    return this.deliveryRepo.save(delivery);
  }

  async findAll(deliveryBoyId?: number): Promise<Delivery[]> {
    const query = this.deliveryRepo.createQueryBuilder('delivery')
      .leftJoinAndSelect('delivery.order', 'order')
      .leftJoinAndSelect('delivery.deliveryBoy', 'deliveryBoy')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.address', 'address');

    if (deliveryBoyId) {
      query.where('delivery.deliveryBoyId = :deliveryBoyId', { deliveryBoyId });
    }

    return query.getMany();
  }

  async findOne(id: number): Promise<Delivery> {
    const delivery = await this.deliveryRepo.findOne({
      where: { id },
      relations: ['order', 'deliveryBoy', 'order.user', 'order.address', 'order.orderItems'],
    });

    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    return delivery;
  }

  async updateStatus(id: number, dto: UpdateDeliveryStatusDto): Promise<Delivery> {
    const delivery = await this.findOne(id);
    
    delivery.status = dto.status;
    if (dto.notes) {
      delivery.notes = dto.notes;
    }

    // Update timestamps based on status
    switch (dto.status) {
      case DeliveryStatus.PICKED_UP:
        delivery.pickedUpAt = new Date();
        break;
      case DeliveryStatus.DELIVERED:
        delivery.deliveredAt = new Date();
        break;
    }

    return this.deliveryRepo.save(delivery);
  }

  async updateLocation(id: number, dto: UpdateDeliveryLocationDto): Promise<Delivery> {
    const delivery = await this.findOne(id);
    
    Object.assign(delivery, dto);
    return this.deliveryRepo.save(delivery);
  }

  async findAssignedDeliveries(deliveryBoyId: number): Promise<Delivery[]> {
    return this.deliveryRepo.find({
      where: { 
        deliveryBoyId,
        status: DeliveryStatus.ASSIGNED
      },
      relations: ['order', 'order.user', 'order.address'],
    });
  }

  async findCompletedDeliveries(deliveryBoyId: number): Promise<Delivery[]> {
    return this.deliveryRepo.find({
      where: { 
        deliveryBoyId,
        status: DeliveryStatus.DELIVERED
      },
      relations: ['order', 'order.user', 'order.address'],
    });
  }

  async remove(id: number): Promise<void> {
    const delivery = await this.findOne(id);
    await this.deliveryRepo.remove(delivery);
  }
} 