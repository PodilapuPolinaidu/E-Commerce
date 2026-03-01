import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WishlistItem } from './entities/wishlist-item.entity';
import { AddToWishlistDto } from './dto/add-to-wishlist.dto';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(WishlistItem)
    private wishlistItemRepository: Repository<WishlistItem>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async addToWishlist(userId: number, addToWishlistDto: AddToWishlistDto): Promise<WishlistItem> {
    const { productId } = addToWishlistDto;

    // Check if product exists
    const product = await this.productRepository.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if item already exists in wishlist
    const existingItem = await this.wishlistItemRepository.findOne({
      where: { userId, productId },
    });

    if (existingItem) {
      throw new BadRequestException('Product already exists in wishlist');
    }

    // Create new wishlist item
    const wishlistItem = this.wishlistItemRepository.create({
      userId,
      productId,
    });

    return await this.wishlistItemRepository.save(wishlistItem);
  }

  async getWishlist(userId: number): Promise<WishlistItem[]> {
    return await this.wishlistItemRepository.find({
      where: { userId },
      relations: ['product', 'product.images'],
      order: { createdAt: 'DESC' },
    });
  }

  async removeFromWishlist(userId: number, wishlistItemId: number): Promise<void> {
    const result = await this.wishlistItemRepository.delete({
      id: wishlistItemId,
      userId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Wishlist item not found');
    }
  }

  async removeByProductId(userId: number, productId: number): Promise<void> {
    const result = await this.wishlistItemRepository.delete({
      userId,
      productId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Wishlist item not found');
    }
  }

  async clearWishlist(userId: number): Promise<void> {
    await this.wishlistItemRepository.delete({ userId });
  }

  async isInWishlist(userId: number, productId: number): Promise<boolean> {
    const item = await this.wishlistItemRepository.findOne({
      where: { userId, productId },
    });
    return !!item;
  }

  async getWishlistItemCount(userId: number): Promise<number> {
    return await this.wishlistItemRepository.count({
      where: { userId },
    });
  }

  async moveToCart(userId: number, wishlistItemId: number, quantity: number = 1): Promise<{
    message: string;
    cartItem?: any;
  }> {
    const wishlistItem = await this.wishlistItemRepository.findOne({
      where: { id: wishlistItemId, userId },
      relations: ['product'],
    });

    if (!wishlistItem) {
      throw new NotFoundException('Wishlist item not found');
    }

    // Check stock availability
    if (wishlistItem.product.stockQuantity < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    // Remove from wishlist
    await this.removeFromWishlist(userId, wishlistItemId);

    return {
      message: 'Item moved to cart successfully',
      cartItem: {
        productId: wishlistItem.productId,
        quantity,
        product: wishlistItem.product,
      },
    };
  }
} 