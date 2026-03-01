import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../products/entities/product.entity';

@Entity('accessory_types')
export class AccessoryType {
  @ApiProperty({ description: 'Unique identifier for the accessory type' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Accessory type name', example: 'Necklace' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Accessory type description', example: 'Jewelry worn around the neck', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Whether the accessory type is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Note: Products use accessory type enum, not direct relationships
} 