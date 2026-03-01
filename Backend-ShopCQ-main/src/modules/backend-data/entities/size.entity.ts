import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../products/entities/product.entity';

@Entity('sizes')
export class Size {
  @ApiProperty({ description: 'Unique identifier for the size' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Size name', example: 'M' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Size description', example: 'Medium size', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Size category', example: 'clothing', required: false })
  @Column({ nullable: true })
  category: string; // e.g., 'clothing', 'shoes', 'accessories'

  @ApiProperty({ description: 'Whether the size is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Note: Products use size enum, not direct relationships
} 