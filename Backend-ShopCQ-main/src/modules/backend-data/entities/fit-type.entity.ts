import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('fit_types')
export class FitType {
  @ApiProperty({ description: 'Unique identifier for the fit type' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Fit type name', example: 'Regular Fit' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Fit type description', example: 'Standard regular fit for comfortable wear', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Whether the fit type is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
} 