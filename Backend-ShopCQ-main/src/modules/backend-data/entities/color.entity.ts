import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../products/entities/product.entity';

@Entity('colors')
export class Color {
  @ApiProperty({ description: 'Unique identifier for the color' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Color name', example: 'Navy Blue' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Hexadecimal color code', example: '#000080' })
  @Column({ unique: true })
  hexCode: string;

  @ApiProperty({ description: 'Color description', example: 'Deep navy blue color', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Whether the color is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Note: Products use color names as strings, not direct relationships
} 