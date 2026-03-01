import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('patterns')
export class Pattern {
  @ApiProperty({ description: 'Unique identifier for the pattern' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Pattern name', example: 'Solid' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({ description: 'Pattern description', example: 'Plain solid color without any design', required: false })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Whether the pattern is active', default: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
} 