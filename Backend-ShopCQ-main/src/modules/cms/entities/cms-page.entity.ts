import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum CMSPageType {
  ABOUT_US = 'about-us',
  TERMS = 'terms',
  PRIVACY_POLICY = 'privacy-policy',
  SHIPPING_POLICY = 'shipping-policy',
  RETURN_POLICY = 'return-policy',
  CONTACT_INFO = 'contact-info',
  FAQ = 'faq',
  CUSTOM = 'custom',
}

@Entity('cms_pages')
export class CmsPage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 200, unique: true })
  slug: string;

  @Column({ type: 'text' })
  content: string;

  @Column({
    type: 'enum',
    enum: CMSPageType,
    default: CMSPageType.CUSTOM,
  })
  type: CMSPageType;

  @Column({ length: 500, nullable: true })
  metaTitle: string;

  @Column({ type: 'text', nullable: true })
  metaDescription: string;

  @Column({ length: 500, nullable: true })
  metaKeywords: string;

  @Column({ type: 'text', nullable: true })
  excerpt: string;

  @Column({ length: 500, nullable: true })
  featuredImage: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  sortOrder: number;

  @Column({ length: 100, nullable: true })
  phone: string;

  @Column({ length: 200, nullable: true })
  email: string;

  @Column({ length: 500, nullable: true })
  address: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
} 