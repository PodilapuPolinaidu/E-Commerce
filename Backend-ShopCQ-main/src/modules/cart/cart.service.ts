import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async addToCart(userId: number, addToCartDto: AddToCartDto): Promise<CartItem> {
    const { productId, quantity, size, color } = addToCartDto;

    // Check if product exists and has sufficient stock
    const product = await this.productRepository.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.stockQuantity < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    // Check if item already exists in cart
    const existingItem = await this.cartItemRepository.findOne({
      where: {
        userId,
        productId,
        size: size || null,
        color: color || null,
      },
    });

    if (existingItem) {
      // Update quantity if item already exists
      existingItem.quantity += quantity;
      return await this.cartItemRepository.save(existingItem);
    }

    // Create new cart item
    const cartItem = this.cartItemRepository.create({
      userId,
      productId,
      quantity,
      size,
      color,
    });

    return await this.cartItemRepository.save(cartItem);
  }

  async getCart(userId: number): Promise<CartItem[]> {
    return await this.cartItemRepository.find({
      where: { userId },
      relations: ['product', 'product.images'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateCartItem(userId: number, cartItemId: number, updateDto: UpdateCartItemDto): Promise<CartItem> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: cartItemId, userId },
      relations: ['product', 'product.images'],
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    // Check stock availability
    if (cartItem.product.stockQuantity < updateDto.quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    // Update cart item
    Object.assign(cartItem, updateDto);
    return await this.cartItemRepository.save(cartItem);
  }

  async removeFromCart(userId: number, cartItemId: number): Promise<void> {
    const result = await this.cartItemRepository.delete({
      id: cartItemId,
      userId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Cart item not found');
    }
  }

  async clearCart(userId: number): Promise<void> {
    await this.cartItemRepository.delete({ userId });
  }

  async getCartSummary(userId: number): Promise<{
    totalItems: number;
    totalValue: number;
    items: CartItem[];
  }> {
    const items = await this.getCart(userId);
    
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = items.reduce((sum, item) => {
      const price = item.product.discountPrice || item.product.price;
      return sum + (price * item.quantity);
    }, 0);

    return {
      totalItems,
      totalValue,
      items,
    };
  }

  async getCartItemCount(userId: number): Promise<number> {
    const result = await this.cartItemRepository
      .createQueryBuilder('cartItem')
      .select('SUM(cartItem.quantity)', 'count')
      .where('cartItem.userId = :userId', { userId })
      .getRawOne();

    return parseInt(result.count) || 0;
  }
} 