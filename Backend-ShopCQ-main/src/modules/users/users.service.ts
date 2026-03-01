import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserRole } from '@/common/enums/user-role.enum';
import { CreateAddressDto } from './dto/create-address.dto';
import { Address } from './entities/address.entity';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
  ) {}

  async promoteToAdmin(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.role = UserRole.ADMIN;
    return this.userRepository.save(user);
  }

  async demoteToUser(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.role = UserRole.USER;
    return this.userRepository.save(user);
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async addAddress(userId: number, dto: CreateAddressDto): Promise<Address> {
    const address = this.addressRepository.create({ ...dto, user: { id: userId } });
    return this.addressRepository.save(address);
  }

  async updateAddress(userId: number, addressId: number, dto: UpdateAddressDto): Promise<Address> {
    const address = await this.addressRepository.findOne({ where: { id: addressId, user: { id: userId } } });
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    Object.assign(address, dto);
    return this.addressRepository.save(address);
  }

  async deleteAddress(userId: number, addressId: number): Promise<{ message: string }> {
    const address = await this.addressRepository.findOne({ where: { id: addressId, user: { id: userId } } });
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    await this.addressRepository.remove(address);
    return { message: 'Address deleted successfully' };
  }

  async getAddresses(userId: number): Promise<Address[]> {
    return this.addressRepository.find({ where: { user: { id: userId } } });
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find();
  }
} 