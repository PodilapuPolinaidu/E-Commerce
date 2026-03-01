import { Controller, Patch, Param, UseGuards, Request, ParseIntPipe, ForbiddenException, Body, Post, Delete, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@/common/enums/user-role.enum';
import { UsersService } from './users.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('promote/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Promote user to admin (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID to promote', type: 'number' })
  @ApiResponse({ status: 200, description: 'User promoted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async promoteToAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.promoteToAdmin(id);
  }

  @Patch('demote/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Demote admin to user (Admin only)' })
  @ApiParam({ name: 'id', description: 'User ID to demote', type: 'number' })
  @ApiResponse({ status: 200, description: 'User demoted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async demoteToUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.demoteToUser(id);
  }

  @Post('addresses')
  @ApiOperation({ summary: 'Add a new address for the authenticated user' })
  @ApiResponse({ status: 201, description: 'Address created successfully' })
  async addAddress(@Body() dto: CreateAddressDto, @Request() req) {
    // req.user.id should be available from JwtAuthGuard
    return this.usersService.addAddress(req.user.id, dto);
  }

  @Patch('addresses/:id')
  @ApiOperation({ summary: 'Update an address for the authenticated user' })
  @ApiResponse({ status: 200, description: 'Address updated successfully' })
  async updateAddress(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
    @Request() req
  ) {
    return this.usersService.updateAddress(req.user.id, id, dto);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: 'Delete an address for the authenticated user' })
  @ApiResponse({ status: 200, description: 'Address deleted successfully' })
  async deleteAddress(
    @Param('id', ParseIntPipe) id: number,
    @Request() req
  ) {
    return this.usersService.deleteAddress(req.user.id, id);
  }

  @Get('addresses')
  @ApiOperation({ summary: 'List all addresses for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of addresses' })
  async getAddresses(@Request() req) {
    return this.usersService.getAddresses(req.user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of users' })
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user (customer) details by ID' })
  @ApiResponse({ status: 200, description: 'User details' })
  async getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findById(id);
  }
} 