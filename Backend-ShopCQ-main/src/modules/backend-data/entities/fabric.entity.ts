import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../products/entities/product.entity';

@Entity('fabrics')
export class Fabric {
  @ApiProperty({ description: 'Unique identifier for the fabric' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Fabric name', example: 'Cotton' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Fabric description', example: 'Natural cotton fabric', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Fabric composition', example: '100% Cotton', required: false })
  @Column({ nullable: true })
  composition: string;

  @ApiProperty({ description: 'Care instructions', example: 'Machine wash cold', required: false })
  @Column({ nullable: true })
  careInstructions: string;

  @ApiProperty({ description: 'Whether the fabric is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;

  // Note: Products use fabric enum, not direct relationships
} 