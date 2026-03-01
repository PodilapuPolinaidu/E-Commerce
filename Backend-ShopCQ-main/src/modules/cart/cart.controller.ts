import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CartItem } from './entities/cart-item.entity';

@ApiTags('cart')
@Controller('cart')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @ApiOperation({ summary: 'Add item to cart' })
  @ApiResponse({
    status: 201,
    description: 'Item added to cart successfully',
    type: CartItem,
  })
  @ApiResponse({ status: 400, description: 'Bad request - insufficient stock' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async addToCart(@Request() req, @Body() addToCartDto: AddToCartDto): Promise<CartItem> {
    return await this.cartService.addToCart(req.user.id, addToCartDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user cart' })
  @ApiResponse({
    status: 200,
    description: 'Cart items retrieved successfully',
    type: [CartItem],
  })
  async getCart(@Request() req): Promise<CartItem[]> {
    return await this.cartService.getCart(req.user.id);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get cart summary with totals' })
  @ApiResponse({
    status: 200,
    description: 'Cart summary retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalItems: { type: 'number' },
        totalValue: { type: 'number' },
        items: { type: 'array', items: { $ref: '#/components/schemas/CartItem' } },
      },
    },
  })
  async getCartSummary(@Request() req) {
    return await this.cartService.getCartSummary(req.user.id);
  }

  @Get('count')
  @ApiOperation({ summary: 'Get total number of items in cart' })
  @ApiResponse({
    status: 200,
    description: 'Cart item count retrieved successfully',
    schema: { type: 'number' },
  })
  async getCartItemCount(@Request() req): Promise<number> {
    return await this.cartService.getCartItemCount(req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update cart item quantity' })
  @ApiParam({ name: 'id', description: 'Cart item ID' })
  @ApiResponse({
    status: 200,
    description: 'Cart item updated successfully',
    type: CartItem,
  })
  @ApiResponse({ status: 400, description: 'Bad request - insufficient stock' })
  @ApiResponse({ status: 404, description: 'Cart item not found' })
  async updateCartItem(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateCartItemDto,
  ): Promise<CartItem> {
    return await this.cartService.updateCartItem(req.user.id, id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiParam({ name: 'id', description: 'Cart item ID' })
  @ApiResponse({ status: 200, description: 'Item removed from cart successfully' })
  @ApiResponse({ status: 404, description: 'Cart item not found' })
  async removeFromCart(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    await this.cartService.removeFromCart(req.user.id, id);
    return { message: 'Item removed from cart successfully' };
  }

  @Delete()
  @ApiOperation({ summary: 'Clear entire cart' })
  @ApiResponse({ status: 200, description: 'Cart cleared successfully' })
  async clearCart(@Request() req): Promise<{ message: string }> {
    await this.cartService.clearCart(req.user.id);
    return { message: 'Cart cleared successfully' };
  }
} 