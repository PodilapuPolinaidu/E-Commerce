import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { 
  ProductType, 
  Gender, 
  ProductStatus,
  AccessoryType,
  Material,
} from '@/common/enums/product-type.enum';
import { Category } from '@/modules/categories/entities/category.entity';
import { Subcategory } from '@/modules/categories/entities/subcategory.entity';
import { OrderItem } from '@/modules/orders/entities/order-item.entity';
import { ProductImage } from './product-image.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  productName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discountPrice: number;

  @Column({ name: 'stockQuantity', default: 0 })
  stockQuantity: number;

  @Column({ default: 0 })
  soldCount: number;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status: ProductStatus;

  @Column({ nullable: true })
  categoryId: number;

  @Column({ nullable: true })
  subCategoryId: number;

  @Column({
    type: 'enum',
    enum: ProductType,
  })
  productType: ProductType;

  @Column({
    type: 'enum',
    enum: Gender,
    nullable: true,
  })
  gender: Gender;

  // Clothing-specific fields using backend data IDs
  @Column({ nullable: true })
  fabricId: number;

  @Column('simple-array', { nullable: true })
  sizeIds: number[];

  @Column('simple-array', { nullable: true })
  colorIds: number[];

  @Column({ nullable: true })
  sleeveTypeId: number;

  @Column({ nullable: true })
  fitTypeId: number;

  @Column({ nullable: true })
  patternId: number;

  // Accessory-specific fields
  @Column({
    type: 'enum',
    enum: AccessoryType,
    nullable: true,
  })
  accessoryType: AccessoryType;

  @Column({
    type: 'enum',
    enum: Material,
    nullable: true,
  })
  material: Material;

  @Column({ nullable: true })
  accessoryColor: string;

  @Column({ length: 100, nullable: true })
  warrantyPeriod: string;

  @Column({ length: 200, nullable: true })
  sizeDetails: string;

  // Additional fields
  @Column({ default: false })
  isFeatured: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ length: 500, nullable: true })
  metaTitle: string;

  @Column({ type: 'text', nullable: true })
  metaDescription: string;

  @Column({ length: 200, nullable: true })
  sku: string;

  @Column({ length: 200, nullable: true })
  brand: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @ManyToOne(() => Subcategory, (subcategory) => subcategory.products)
  @JoinColumn({ name: 'subCategoryId' })
  subcategory: Subcategory;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  orderItems: OrderItem[];

  @OneToMany(() => ProductImage, (image) => image.product, { cascade: true })
  images: ProductImage[];

  // Virtual properties
  get finalPrice(): number {
    return this.discountPrice || this.price;
  }

  get discountPercentage(): number {
    if (!this.discountPrice || this.discountPrice >= this.price) {
      return 0;
    }
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }

  get isInStock(): boolean {
    return this.stockQuantity > 0;
  }

  get isOnSale(): boolean {
    return this.discountPrice > 0 && this.discountPrice < this.price;
  }
} 