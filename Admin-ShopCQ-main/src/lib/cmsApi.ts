import axios from 'axios';

// Create axios instance for CMS API
const cmsApi = axios.create({
  baseURL: '/api', // Use the same base URL as main API
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens
cmsApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
cmsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('CMS API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Types
export interface CMSPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  type: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  excerpt?: string;
  featuredImage?: string;
  isActive: boolean;
  sortOrder: number;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCMSPageData {
  title: string;
  slug: string;
  content: string;
  type: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  excerpt?: string;
  featuredImage?: string;
  isActive?: boolean;
  sortOrder?: number;
  phone?: string;
  email?: string;
  address?: string;
}

export interface UpdateCMSPageData extends Partial<CreateCMSPageData> {}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  supportEmail: string;
  socialMedia: {
    facebook: string;
    twitter: string;
    instagram: string;
    linkedin: string;
    youtube: string;
  };
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
}

export interface CMSStatistics {
  totalPages: number;
  activePages: number;
  inactivePages: number;
  pagesByType: {
    [key: string]: number;
  };
  recentUpdates: CMSPage[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// CMS API Service
export const cmsService = {
  // Get all active CMS pages
  getActivePages: (): Promise<CMSPage[]> =>
    cmsApi.get('/cms/pages').then((res) => res.data),

  // Get all CMS pages (Admin only)
  getAllPages: (params?: {
    page?: number;
    limit?: number;
    type?: string;
    isActive?: boolean;
  }): Promise<PaginatedResponse<CMSPage>> =>
    cmsApi.get('/cms/pages', { params }).then((res) => res.data),

  // Create a new CMS page
  createPage: (data: CreateCMSPageData): Promise<CMSPage> =>
    cmsApi.post('/cms/pages', data).then((res) => res.data),

  // Get CMS page by ID
  getPageById: (id: string): Promise<CMSPage> =>
    cmsApi.get(`/cms/pages/${id}`).then((res) => res.data),

  // Update a CMS page
  updatePage: (id: string, data: UpdateCMSPageData): Promise<CMSPage> =>
    cmsApi.patch(`/cms/pages/${id}`, data).then((res) => res.data),

  // Delete a CMS page
  deletePage: (id: string): Promise<void> =>
    cmsApi.delete(`/cms/pages/${id}`).then(() => {}),

  // Get CMS page by slug
  getPageBySlug: (slug: string): Promise<CMSPage> =>
    cmsApi.get(`/cms/pages/slug/${slug}`).then((res) => res.data),

  // Search CMS pages
  searchPages: (query: string, params?: {
    page?: number;
    limit?: number;
    type?: string;
  }): Promise<PaginatedResponse<CMSPage>> =>
    cmsApi.get('/cms/search', { params: { q: query, ...params } }).then((res) => res.data),

  // Toggle CMS page active status
  togglePageStatus: (id: string): Promise<CMSPage> =>
    cmsApi.patch(`/cms/pages/${id}/toggle`).then((res) => res.data),

  // Get CMS statistics
  getStatistics: (): Promise<CMSStatistics> =>
    cmsApi.get('/cms/statistics').then((res) => res.data),

  // Specific page endpoints
  getAboutUs: (): Promise<CMSPage> =>
    cmsApi.get('/cms/about-us').then((res) => res.data),

  getTerms: (): Promise<CMSPage> =>
    cmsApi.get('/cms/terms').then((res) => res.data),

  getPrivacyPolicy: (): Promise<CMSPage> =>
    cmsApi.get('/cms/privacy-policy').then((res) => res.data),

  getShippingPolicy: (): Promise<CMSPage> =>
    cmsApi.get('/cms/shipping-policy').then((res) => res.data),

  getReturnPolicy: (): Promise<CMSPage> =>
    cmsApi.get('/cms/return-policy').then((res) => res.data),

  getContactInfo: (): Promise<ContactInfo> =>
    cmsApi.get('/cms/contact-info').then((res) => res.data),

  getFAQ: (): Promise<CMSPage> =>
    cmsApi.get('/cms/faq').then((res) => res.data),

  // Contact Information Management
  updateContactInfo: (data: ContactInfo): Promise<ContactInfo> =>
    cmsApi.patch('/cms/contact-info', data).then((res) => res.data),

  // Site Settings Management
  getSiteSettings: (): Promise<SiteSettings> =>
    cmsApi.get('/cms/site-settings').then((res) => res.data),

  updateSiteSettings: (data: Partial<SiteSettings>): Promise<SiteSettings> =>
    cmsApi.patch('/cms/site-settings', data).then((res) => res.data),

  // File Upload for CMS
  uploadImage: (file: File): Promise<{ url: string; filename: string }> => {
    const formData = new FormData();
    formData.append('image', file);
    
    return cmsApi.post('/cms/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then((res) => res.data);
  },

  // Bulk operations
  bulkUpdatePages: (updates: Array<{ id: string; data: UpdateCMSPageData }>): Promise<CMSPage[]> =>
    cmsApi.patch('/cms/pages/bulk', { updates }).then((res) => res.data),

  bulkDeletePages: (ids: string[]): Promise<void> =>
    cmsApi.delete('/cms/pages/bulk', { data: { ids } }).then(() => {}),

  // Export/Import functionality
  exportPages: (type?: string): Promise<{ data: CMSPage[]; filename: string }> =>
    cmsApi.get('/cms/export', { params: { type } }).then((res) => res.data),

  importPages: (file: File): Promise<{ imported: number; errors: string[] }> => {
    const formData = new FormData();
    formData.append('file', file);
    
    return cmsApi.post('/cms/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then((res) => res.data);
  },
};

// Utility functions
export const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

export const validateCMSPage = (data: CreateCMSPageData): string[] => {
  const errors: string[] = [];
  
  if (!data.title?.trim()) {
    errors.push('Title is required');
  }
  
  if (!data.slug?.trim()) {
    errors.push('Slug is required');
  }
  
  if (!data.content?.trim()) {
    errors.push('Content is required');
  }
  
  if (!data.type?.trim()) {
    errors.push('Type is required');
  }
  
  return errors;
};

export const sanitizeHTML = (html: string): string => {
  // Basic HTML sanitization - in production, use a proper library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

export default cmsService; 