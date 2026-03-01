import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/modules/users/entities/user.entity';
import { DeliveryBoy } from '@/modules/delivery-boys/entities/delivery-boy.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(DeliveryBoy)
    private deliveryBoyRepo: Repository<DeliveryBoy>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    if (payload.role === 'DELIVERY_BOY') {
      const boy = await this.deliveryBoyRepo.findOne({ where: { id: payload.sub } });
      if (!boy) {
        throw new UnauthorizedException('Invalid token or delivery boy not found');
      }
      return {
        id: boy.id,
        email: boy.email,
        role: 'DELIVERY_BOY',
        name: boy.name,
        phoneNumber: boy.phoneNumber,
      };
    }
    // Default: check user
    const user = await this.userRepository.findOne({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid token or user inactive');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
  }
} 