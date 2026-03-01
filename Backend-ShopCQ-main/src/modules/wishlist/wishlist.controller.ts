import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { WishlistService } from './wishlist.service';
import { AddToWishlistDto } from './dto/add-to-wishlist.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { WishlistItem } from './entities/wishlist-item.entity';

@ApiTags('wishlist')
@Controller('wishlist')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  @ApiOperation({ summary: 'Add item to wishlist' })
  @ApiResponse({
    status: 201,
    description: 'Item added to wishlist successfully',
    type: WishlistItem,
  })
  @ApiResponse({ status: 400, description: 'Bad request - item already in wishlist' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async addToWishlist(@Request() req, @Body() addToWishlistDto: AddToWishlistDto): Promise<WishlistItem> {
    return await this.wishlistService.addToWishlist(req.user.id, addToWishlistDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user wishlist' })
  @ApiResponse({
    status: 200,
    description: 'Wishlist items retrieved successfully',
    type: [WishlistItem],
  })
  async getWishlist(@Request() req): Promise<WishlistItem[]> {
    return await this.wishlistService.getWishlist(req.user.id);
  }

  @Get('count')
  @ApiOperation({ summary: 'Get total number of items in wishlist' })
  @ApiResponse({
    status: 200,
    description: 'Wishlist item count retrieved successfully',
    schema: { type: 'number' },
  })
  async getWishlistItemCount(@Request() req): Promise<number> {
    return await this.wishlistService.getWishlistItemCount(req.user.id);
  }

  @Get('check/:productId')
  @ApiOperation({ summary: 'Check if product is in wishlist' })
  @ApiParam({ name: 'productId', description: 'Product ID to check' })
  @ApiResponse({
    status: 200,
    description: 'Check result retrieved successfully',
    schema: { type: 'boolean' },
  })
  async isInWishlist(
    @Request() req,
    @Param('productId', ParseIntPipe) productId: number,
  ): Promise<boolean> {
    return await this.wishlistService.isInWishlist(req.user.id, productId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove item from wishlist by ID' })
  @ApiParam({ name: 'id', description: 'Wishlist item ID' })
  @ApiResponse({ status: 200, description: 'Item removed from wishlist successfully' })
  @ApiResponse({ status: 404, description: 'Wishlist item not found' })
  async removeFromWishlist(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    await this.wishlistService.removeFromWishlist(req.user.id, id);
    return { message: 'Item removed from wishlist successfully' };
  }

  @Delete('product/:productId')
  @ApiOperation({ summary: 'Remove item from wishlist by product ID' })
  @ApiParam({ name: 'productId', description: 'Product ID' })
  @ApiResponse({ status: 200, description: 'Item removed from wishlist successfully' })
  @ApiResponse({ status: 404, description: 'Wishlist item not found' })
  async removeByProductId(
    @Request() req,
    @Param('productId', ParseIntPipe) productId: number,
  ): Promise<{ message: string }> {
    await this.wishlistService.removeByProductId(req.user.id, productId);
    return { message: 'Item removed from wishlist successfully' };
  }

  @Delete()
  @ApiOperation({ summary: 'Clear entire wishlist' })
  @ApiResponse({ status: 200, description: 'Wishlist cleared successfully' })
  async clearWishlist(@Request() req): Promise<{ message: string }> {
    await this.wishlistService.clearWishlist(req.user.id);
    return { message: 'Wishlist cleared successfully' };
  }

  @Post(':id/move-to-cart')
  @ApiOperation({ summary: 'Move wishlist item to cart' })
  @ApiParam({ name: 'id', description: 'Wishlist item ID' })
  @ApiQuery({ name: 'quantity', required: false, description: 'Quantity to add to cart', type: 'number' })
  @ApiResponse({
    status: 200,
    description: 'Item moved to cart successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        cartItem: {
          type: 'object',
          properties: {
            productId: { type: 'number' },
            quantity: { type: 'number' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - insufficient stock' })
  @ApiResponse({ status: 404, description: 'Wishlist item not found' })
  async moveToCart(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Query('quantity') quantity?: string,
  ): Promise<{ message: string; cartItem?: any }> {
    const qty = quantity ? parseInt(quantity) : 1;
    return await this.wishlistService.moveToCart(req.user.id, id, qty);
  }
} 