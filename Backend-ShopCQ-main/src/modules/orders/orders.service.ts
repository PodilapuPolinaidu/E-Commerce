import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Payment } from './entities/payment.entity';
import { PlaceOrderDto, OrderItemDto } from './dto/place-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { Address } from '../users/entities/address.entity';
import { Coupon } from '../coupons/entities/coupon.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { OrderStatus } from '@/common/enums/order-status.enum';
import { PaymentStatus } from '@/common/enums/payment-status.enum';
import { UserRole } from '@/common/enums/user-role.enum';
import { AssignDeliveryBoyDto } from './dto/assign-delivery-boy.dto';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto';
import { DeliveryBoy } from '@/modules/delivery-boys/entities/delivery-boy.entity';
import { DeliveryStatus } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
    @InjectRepository(Coupon)
    private couponRepository: Repository<Coupon>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
  ) {}

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${timestamp}-${random}`;
  }

  async placeOrder(userId: number, placeOrderDto: PlaceOrderDto): Promise<Order> {
    const { addressId, items, couponId, paymentMethod, paymentProvider, notes, paymentStatus } = placeOrderDto;

    // Validate address
    const address = await this.addressRepository.findOne({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new NotFoundException('Shipping address not found');
    }

    // Validate and calculate order items
    let subtotal = 0;
    const orderItems: Partial<OrderItem>[] = [];

    for (const item of items) {
      const product = await this.productRepository.findOne({
        where: { id: item.productId },
      });
      if (!product) {
        throw new NotFoundException(`Product with ID ${item.productId} not found`);
      }
      if (product.stockQuantity < item.quantity) {
        throw new BadRequestException(`Insufficient stock for product ${product.productName}`);
      }

      const price = product.discountPrice || product.price;
      const totalPrice = price * item.quantity;
      subtotal += totalPrice;

      orderItems.push({
        productId: item.productId,
        productName: product.productName,
        price: product.price,
        discountPrice: product.discountPrice,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: product.images ? (typeof product.images === 'string' ? JSON.parse(product.images)[0] : product.images[0]) : null,
        totalPrice,
      });
    }

    // Calculate coupon discount
    let couponDiscount = 0;
    if (couponId) {
      const coupon = await this.couponRepository.findOne({
        where: { id: couponId, isActive: true },
      });
      if (coupon && subtotal >= (coupon.minOrderAmount || 0)) {
        couponDiscount = coupon.calculateDiscount(subtotal);
      }
    }

    // Calculate totals
    const tax = subtotal * 0.1; // 10% tax
    const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const discount = couponDiscount;
    const totalAmount = subtotal + tax + shipping - discount;

    // Create order
    const order = this.orderRepository.create({
      orderNumber: this.generateOrderNumber(),
      userId,
      addressId,
      subtotal,
      tax,
      shipping,
      discount,
      totalAmount,
      couponId,
      couponDiscount,
      notes,
      status: OrderStatus.PENDING,
      paymentStatus: paymentStatus || PaymentStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);

    // Create order items
    const savedOrderItems = await Promise.all(
      orderItems.map(item =>
        this.orderItemRepository.save({
          ...item,
          orderId: savedOrder.id,
        }),
      ),
    );

    // Create payment record
    if (paymentMethod && paymentProvider) {
      await this.paymentRepository.save({
        orderId: savedOrder.id,
        amount: totalAmount,
        paymentProvider,
        paymentMethod,
        status: paymentStatus || PaymentStatus.PENDING,
      });
    }

    // Update product stock
    for (const item of items) {
      await this.productRepository
        .createQueryBuilder()
        .update(Product)
        .set({ stockQuantity: () => `stockQuantity - ${item.quantity}` })
        .where('id = :id', { id: item.productId })
        .execute();
    }

    // Clear cart items that were ordered
    const productIds = items.map(item => item.productId);
    await this.cartItemRepository
      .createQueryBuilder()
      .delete()
      .where('userId = :userId AND productId IN (:...productIds)', { userId, productIds })
      .execute();

    return this.getOrderById(savedOrder.id, userId);
  }

  async getOrderById(orderId: number, userId: number, isAdmin = false): Promise<Order> {
    const whereClause = isAdmin ? { id: orderId } : { id: orderId, userId };
    
    const order = await this.orderRepository.findOne({
      where: whereClause,
      relations: ['user', 'address', 'orderItems', 'orderItems.product', 'payments'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async getUserOrders(userId: number, page = 1, limit = 10): Promise<{
    orders: Order[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const [orders, total] = await this.orderRepository.findAndCount({
      where: { userId },
      relations: ['orderItems', 'payments'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllOrders(page = 1, limit = 10, status?: OrderStatus): Promise<{
    orders: Order[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const whereClause = status ? { status } : {};
    
    const [orders, total] = await this.orderRepository.findAndCount({
      where: whereClause,
      relations: ['user', 'orderItems', 'payments'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDeliveryBoyOrders(
    deliveryBoyId: number,
    page = 1,
    limit = 10,
    status?: OrderStatus,
    sort: 'asc' | 'desc' = 'desc',
  ): Promise<{
    orders: Order[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const whereClause: any = { deliveryBoyId };
    if (status) {
      whereClause.status = status;
    }

    const [orders, total] = await this.orderRepository.findAndCount({
      where: whereClause,
      relations: ['user', 'orderItems', 'payments', 'address'],
      order: { createdAt: sort.toUpperCase() as 'ASC' | 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getDeliveryBoyOrderStats(
    deliveryBoyId: number,
    period: 'day' | 'week' | 'month' = 'week',
  ): Promise<{
    totalOrders: number;
    pendingOrders: number;
    confirmedOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    periodStats: {
      period: string;
      orders: number;
      delivered: number;
    }[];
  }> {
    const [
      totalOrders,
      pendingOrders,
      confirmedOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
    ] = await Promise.all([
      this.orderRepository.count({ where: { deliveryBoyId } }),
      this.orderRepository.count({ where: { deliveryBoyId, status: OrderStatus.PENDING } }),
      this.orderRepository.count({ where: { deliveryBoyId, status: OrderStatus.CONFIRMED } }),
      this.orderRepository.count({ where: { deliveryBoyId, status: OrderStatus.SHIPPED } }),
      this.orderRepository.count({ where: { deliveryBoyId, status: OrderStatus.DELIVERED } }),
      this.orderRepository.count({ where: { deliveryBoyId, status: OrderStatus.CANCELLED } }),
    ]);

    // Simple period stats - just return basic counts for now
    const periodStats = [
      {
        period: 'Today',
        orders: pendingOrders + confirmedOrders + shippedOrders + deliveredOrders,
        delivered: deliveredOrders,
      }
    ];

    return {
      totalOrders,
      pendingOrders,
      confirmedOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      periodStats,
    };
  }

  async updateOrderStatus(
    orderId: number,
    updateDto: UpdateOrderStatusDto,
    userId: number,
    isAdmin = false,
  ): Promise<Order> {
    const order = await this.getOrderById(orderId, userId, isAdmin);

    // Check if user can update this order
    if (!isAdmin && order.userId !== userId) {
      throw new ForbiddenException('You can only update your own orders');
    }

    // Validate status transition
    if (!this.isValidStatusTransition(order.status, updateDto.status)) {
      throw new BadRequestException(`Invalid status transition from ${order.status} to ${updateDto.status}`);
    }

    // Update order
    Object.assign(order, updateDto);
    const updatedOrder = await this.orderRepository.save(order);

    return this.getOrderById(orderId, userId, isAdmin);
  }

  async cancelOrder(orderId: number, userId: number, isAdmin = false): Promise<Order> {
    const order = await this.getOrderById(orderId, userId, isAdmin);

    if (!isAdmin && order.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    if (!order.canCancel) {
      throw new BadRequestException('Order cannot be cancelled at this stage');
    }

    // Update order status
    order.status = OrderStatus.CANCELLED;
    const updatedOrder = await this.orderRepository.save(order);

    // Restore product stock
    for (const item of order.orderItems) {
      await this.productRepository
        .createQueryBuilder()
        .update(Product)
        .set({ stockQuantity: () => `stockQuantity + ${item.quantity}` })
        .where('id = :id', { id: item.productId })
        .execute();
    }

    return this.getOrderById(orderId, userId, isAdmin);
  }

  async getOrderStatistics(): Promise<{
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
  }> {
    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue,
      averageOrderValue,
    ] = await Promise.all([
      this.orderRepository.count(),
      this.orderRepository.count({ where: { status: OrderStatus.PENDING } }),
      this.orderRepository.count({ where: { status: OrderStatus.DELIVERED } }),
      this.orderRepository.count({ where: { status: OrderStatus.CANCELLED } }),
      this.orderRepository
        .createQueryBuilder('order')
        .select('SUM(order.totalAmount)', 'total')
        .where('order.status = :status', { status: OrderStatus.DELIVERED })
        .getRawOne()
        .then(result => parseFloat(result.total) || 0),
      this.orderRepository
        .createQueryBuilder('order')
        .select('AVG(order.totalAmount)', 'average')
        .where('order.status = :status', { status: OrderStatus.DELIVERED })
        .getRawOne()
        .then(result => parseFloat(result.average) || 0),
    ]);

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue,
      averageOrderValue,
    };
  }

  async generateInvoice(orderId: number, userId: number, isAdmin = false): Promise<{
    order: Order;
    invoiceData: any;
  }> {
    const order = await this.getOrderById(orderId, userId, isAdmin);

    const invoiceData = {
      invoiceNumber: `INV-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      orderDate: order.createdAt,
      customer: {
        name: order.user.name,
        email: order.user.email,
        phone: order.user.phone,
      },
      shippingAddress: {
        addressLine: order.address.addressLine,
        city: order.address.city,
        state: order.address.state,
        pincode: order.address.pincode,
        phone: order.address.phone,
      },
      items: order.orderItems.map(item => ({
        name: item.productName,
        quantity: item.quantity,
        price: item.price,
        discountPrice: item.discountPrice,
        total: item.totalPrice,
        size: item.size,
        color: item.color,
      })),
      subtotal: order.subtotal,
      tax: order.tax,
      shipping: order.shipping,
      discount: order.discount,
      totalAmount: order.totalAmount,
      status: order.status,
      paymentStatus: order.paymentStatus,
    };

    return { order, invoiceData };
  }

  async assignDeliveryBoy(orderId: number, dto: AssignDeliveryBoyDto): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    const deliveryBoy = await this.userRepository.findOne({ where: { id: dto.deliveryBoyId } });
    if (!deliveryBoy) throw new NotFoundException('Delivery boy not found');
    order.deliveryBoyId = deliveryBoy.id;
    order.deliveryStatus = DeliveryStatus.ASSIGNED;
    await this.orderRepository.save(order);
    return this.getOrderById(orderId, order.userId);
  }

  async updateDeliveryStatus(orderId: number, dto: UpdateDeliveryStatusDto): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    order.deliveryStatus = dto.deliveryStatus;
    await this.orderRepository.save(order);
    return this.getOrderById(orderId, order.userId);
  }

  private isValidStatusTransition(currentStatus: OrderStatus, newStatus: OrderStatus): boolean {
    const validTransitions = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
      [OrderStatus.DELIVERED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }
} 