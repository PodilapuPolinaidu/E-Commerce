import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('sleeve_types')
export class SleeveType {
  @ApiProperty({ description: 'Unique identifier for the sleeve type' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Sleeve type name', example: 'Long Sleeve' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Sleeve type description', example: 'Full length sleeves covering the arms', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Whether the sleeve type is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
} 