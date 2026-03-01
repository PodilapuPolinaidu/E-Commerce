import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BannerType, BannerStatus, BannerPosition } from '@/common/enums/banner-type.enum';
import { Category } from '@/modules/categories/entities/category.entity';

@Entity('banners')
export class Banner {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 500 })
  imageUrl: string;

  @Column({ length: 500, nullable: true })
  mobileImageUrl: string;

  @Column({ length: 500, nullable: true })
  linkUrl: string;

  @Column({
    type: 'enum',
    enum: BannerType,
    default: BannerType.HERO,
  })
  type: BannerType;

  @Column({
    type: 'enum',
    enum: BannerStatus,
    default: BannerStatus.ACTIVE,
  })
  status: BannerStatus;

  @Column({
    type: 'enum',
    enum: BannerPosition,
    default: BannerPosition.TOP,
  })
  position: BannerPosition;

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  categoryId: number;

  @Column({ nullable: true })
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

  @Column({ length: 100, nullable: true })
  buttonText: string;

  @Column({ length: 50, nullable: true })
  buttonColor: string;

  @Column({ length: 200, nullable: true })
  altText: string;

  @Column({ length: 500, nullable: true })
  metaTitle: string;

  @Column({ type: 'text', nullable: true })
  metaDescription: string;

  @Column({ default: 0 })
  clickCount: number;

  @Column({ default: 0 })
  viewCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Category, (category) => category.banners)
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  // Virtual properties
  get isExpired(): boolean {
    if (!this.endDate) return false;
    return new Date() > this.endDate;
  }

  get isScheduled(): boolean {
    if (!this.startDate) return false;
    return new Date() < this.startDate;
  }

  get isCurrentlyActive(): boolean {
    if (this.status !== BannerStatus.ACTIVE) return false;
    if (this.isExpired) return false;
    if (this.isScheduled) return false;
    return true;
  }
} 