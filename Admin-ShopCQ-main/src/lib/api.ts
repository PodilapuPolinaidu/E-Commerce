import axios, { AxiosResponse } from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: '/api', // Use Vite proxy instead of direct backend URL
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens
api.interceptors.request.use(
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
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Types
export interface Category {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  logo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubCategory {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
  category?: Category;
  gender?: 'MALE' | 'FEMALE' | 'UNISEX';
  isActive: boolean;
  image?: string | null;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  id: number;
  productId: number;
  imagePath: string;
  altText: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string | number;
  productName: string;
  description?: string;
  price: string | number;
  discountPrice?: string | number;
  stockQuantity: number;
  soldCount?: number;
  categoryId: string | number;
  subCategoryId?: string | number;
  category?: Category;
  subcategory?: SubCategory;
  status: 'active' | 'inactive';
  productType?: 'clothing' | 'accessories';
  gender?: 'men' | 'women' | 'unisex';
  fabric?: string;
  fabricId?: number;
  colors?: string[] | string;
  colorIds?: string;
  sizes?: string[] | string;
  sizeIds?: string;
  sleeveType?: string;
  sleeveTypeId?: number;
  fitType?: string;
  fitTypeId?: number;
  pattern?: string;
  patternId?: number;
  accessoryType?: string | null;
  material?: string | null;
  accessoryColor?: string | null;
  warrantyPeriod?: string | null;
  sizeDetails?: string | null;
  isFeatured?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
  sku?: string;
  brand?: string;
  images?: ProductImage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  user?: User;
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items?: OrderItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product?: Product;
  quantity: number;
  price: number;
}

export interface Payment {
  id: string;
  orderId: string;
  order?: Order;
  amount: number;
  method: 'credit_card' | 'debit_card' | 'paypal' | 'bank_transfer';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  transactionId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Banner {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  mobileImageUrl: string;
  linkUrl: string;
  type: string;
  status: 'active' | 'inactive';
  position: string;
  sortOrder: number;
  isActive: boolean;
  categoryId: number;
  startDate: string;
  endDate: string;
  buttonText: string;
  buttonColor: string;
  altText: string;
  metaTitle: string;
  metaDescription: string;
  clickCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: number;
    name: string;
    description: string;
    image: string | null;
    isActive: boolean;
    sortOrder: number;
    createdAt: string;
    updatedAt: string;
  };
}

export interface Material {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Color {
  id: number;
  name: string;
  hexCode?: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Fabric {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AccessoryType {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Size {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FitType {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SleeveType {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pattern {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Delivery Boy interfaces
export interface DeliveryBoy {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  passwordHash?: string;
  currentStatus: 'available' | 'assigned' | 'inactive';
  location?: string;
  createdAt?: string;
}

export interface DeliveryBoyLoginCredentials {
  phoneNumber: string;
  password: string;
}

export interface DeliveryBoyAuthResponse {
  token: string;
  deliveryBoy: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
    currentStatus: 'available' | 'assigned' | 'inactive';
    location?: string;
    createdAt?: string;
  };
}

export interface CreateDeliveryBoyData {
  name: string;
  email: string;
  phoneNumber: string;
  password: string;
  currentStatus: 'available' | 'assigned' | 'inactive';
  location?: string;
}

export interface UpdateDeliveryBoyData {
  name?: string;
  phoneNumber?: string;
  currentStatus?: 'available' | 'assigned' | 'inactive';
  location?: string;
}

// Authentication types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

// API Response types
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

// Static materials data
export const staticMaterials = [
  { id: '1', name: 'Cotton', description: 'Soft and breathable', isActive: true },
  { id: '2', name: 'Polyester', description: 'Durable and wrinkle-resistant', isActive: true },
  { id: '3', name: 'Wool', description: 'Warm and insulating', isActive: true },
];

// Generic API functions - Updated endpoints
export const apiService = {
  // Authentication
  login: (credentials: LoginCredentials): Promise<AuthResponse> =>
    api.post('/auth/login', credentials).then((res) => res.data),

  logout: (): Promise<void> =>
    api.post('/auth/logout').then(() => {}),

  // Check available auth endpoints
  checkAuthEndpoints: async () => {
    const endpoints = ['/auth/login', '/auth/logout', '/auth/register'];
    const results: { [key: string]: boolean } = {};
    
    for (const endpoint of endpoints) {
      try {
        await api.options(endpoint);
        results[endpoint] = true;
      } catch (error: any) {
        results[endpoint] = error.response?.status !== 404;
      }
    }
    
    console.log('Available auth endpoints:', results);
    return results;
  },

  // Categories
  getCategories: (): Promise<Category[]> => {
    return api.get('/categories').then((res) => {
      console.log('Raw categories response:', res.data);
      // Handle different response structures
      if (Array.isArray(res.data)) {
        return res.data;
      } else if (res.data && Array.isArray(res.data.data)) {
        return res.data.data;
      } else if (res.data && res.data.categories) {
        return res.data.categories;
      } else {
        console.warn('Unexpected categories response structure:', res.data);
        return [];
      }
    });
  },

  getCategory: (id: string): Promise<Category> =>
    api.get(`/categories/${id}`).then((res) => res.data),

  createCategory: (data: { name: string; description?: string; isActive: boolean }): Promise<Category> =>
    api.post('/categories', data).then((res) => res.data),

  updateCategory: (id: string, data: FormData): Promise<Category> =>
    api.put(`/categories/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  deleteCategory: (id: string): Promise<void> =>
    api.delete(`/categories/${id}`).then(() => {}),

  // Sub Categories
  getSubCategories: (): Promise<SubCategory[]> =>
    api.get('/categories/subcategories').then((res) => {
      // Handle both array and object response formats
      if (Array.isArray(res.data)) {
        return res.data;
      } else if (res.data && Array.isArray(res.data.subcategories)) {
        return res.data.subcategories;
      } else {
        console.warn('Unexpected subcategories response structure:', res.data);
        return [];
      }
    }).catch((error) => {
      console.error('Failed to fetch subcategories:', error);
      return [];
    }),

  getSubCategory: (id: string): Promise<SubCategory> =>
    api.get(`/categories`).then((res) => {
      const categories = res.data;
      for (const category of categories) {
        if (category.subcategories) {
          const subCategory = category.subcategories.find((sub: any) => sub.id === id);
          if (subCategory) return subCategory;
        }
      }
      throw new Error('Subcategory not found');
    }),

  createSubCategory: (data: { 
    name: string; 
    categoryId: string; 
    gender: 'MALE' | 'FEMALE' | 'UNISEX'; 
    description?: string; 
    isActive: boolean; 
  }): Promise<SubCategory> =>
    api.post('/subcategories', data).then((res) => res.data),

  updateSubCategory: (id: string, data: FormData): Promise<SubCategory> =>
    api.put(`/categories/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  deleteSubCategory: (id: string): Promise<void> =>
    api.delete(`/categories/${id}`).then(() => {}),

  // Products
  getProducts: (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Promise<PaginatedResponse<Product>> => {
    console.log('🔍 getProducts called with params:', params);
    return api.get('/products', { params }).then((res) => {
      console.log('📦 Raw products response:', res.data);
      console.log('📦 Response status:', res.status);
      console.log('📦 Response headers:', res.headers);
      
      // Handle the actual backend response structure
      if (res.data && Array.isArray(res.data)) {
        // Backend returns array directly
        console.log('✅ Backend returns array directly, length:', res.data.length);
        return {
          data: res.data,
          total: res.data.length,
          page: 1,
          limit: res.data.length,
          totalPages: 1
        };
      } else if (res.data && res.data.products && Array.isArray(res.data.products)) {
        // Backend returns { products: [...] }
        console.log('✅ Backend returns { products: [...] }, length:', res.data.products.length);
        return {
          data: res.data.products,
          total: res.data.products.length,
          page: 1,
          limit: res.data.products.length,
          totalPages: 1
        };
      } else if (res.data && Array.isArray(res.data.data)) {
        // If response has data property with array
        console.log('✅ Backend returns { data: [...] }, length:', res.data.data.length);
        return res.data;
      } else {
        console.warn('⚠️ Unexpected products response structure:', res.data);
        return {
          data: [],
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0
        };
      }
    }).catch((error) => {
      console.error('❌ Failed to fetch products:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error headers:', error.response?.headers);
      // Return empty paginated response on error
      return {
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0
      };
    });
  },

  getProduct: (id: string): Promise<Product> =>
    api.get(`/products/${id}`).then((res) => res.data),

  createProduct: (data: FormData): Promise<Product> => {
    console.log('Creating product with FormData:', data);
    // Log FormData contents for debugging
    for (let [key, value] of data.entries()) {
      console.log(`FormData ${key}:`, value);
    }
    
    return api.post('/products', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => {
      console.log('Product creation response:', res.data);
      return res.data;
    }).catch((error) => {
      console.error('Product creation failed:', error.response?.data || error.message);
      throw error;
    });
  },

  updateProduct: (id: string, data: FormData): Promise<Product> => {
    console.log('Updating product with ID:', id);
    console.log('FormData contents for update:');
    for (let [key, value] of data.entries()) {
      console.log(`Update FormData ${key}:`, value);
    }
    
    // Check if we're using JSON Server (mock mode) or real backend
    const isMockMode = window.location.hostname === 'localhost' && (window.location.port === '5173' || window.location.port === '3000');
    
    if (isMockMode) {
      // Mock update for development with JSON Server
      console.log('🔄 Mock mode: Simulating product update');
      return new Promise((resolve, reject) => {
        // Convert FormData to regular object for JSON Server
        const updateData: any = {};
        let imagesData: any = null;
        
        for (let [key, value] of data.entries()) {
          if (key === 'images' && typeof value === 'string') {
            try {
              imagesData = JSON.parse(value);
            } catch (e) {
              console.warn('Failed to parse images JSON:', e);
            }
          } else {
            updateData[key] = value;
          }
        }
        
        // If we have images data, add it to the update
        if (imagesData) {
          updateData.images = imagesData;
        }
        
        console.log('📝 Mock update data:', updateData);
        
        // Use regular JSON update for JSON Server
        api.put(`/products/${id}`, updateData, {
          headers: { 'Content-Type': 'application/json' },
        }).then((res) => {
          console.log('✅ Mock product update response:', res.data);
          resolve(res.data);
        }).catch((error) => {
          console.error('❌ Mock product update failed:', error.response?.data || error.message);
          reject(error);
        });
      });
    } else {
      // Real backend update
      return api.put(`/products/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((res) => {
        console.log('Product update response:', res.data);
        return res.data;
      }).catch((error) => {
        console.error('Product update failed:', error.response?.data || error.message);
        console.error('Full error response:', error.response);
        throw error;
      });
    }
  },

  deleteProduct: (id: string): Promise<void> =>
    api.delete(`/products/${id}`).then(() => {}),

  // Users - These might require authentication
  getUsers: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PaginatedResponse<User>> =>
    api.get('/users', { params }).then((res) => res.data),

  getUser: (id: string): Promise<User> =>
    api.get(`/users/${id}`).then((res) => res.data),

  updateUser: (id: string, data: Partial<User>): Promise<User> =>
    api.put(`/users/${id}`, data).then((res) => res.data),

  deleteUser: (id: string): Promise<void> =>
    api.delete(`/users/${id}`).then(() => {}),

  // Orders
  getOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<PaginatedResponse<Order>> =>
    api.get('/orders', { params }).then((res) => res.data),

  getOrder: (id: string): Promise<Order> =>
    api.get(`/orders/${id}`).then((res) => res.data),

  updateOrderStatus: (id: string, status: Order['status']): Promise<Order> =>
    api.patch(`/orders/${id}/status`, { status }).then((res) => res.data),

  // Payments
  // The /payments endpoint does not exist. Use admin dashboard endpoints for payment data instead.
  // getPayments: (params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResponse<Payment>> =>
  //   api.get('/payments', { params }).then((res) => res.data),

  // getPayment: (id: string): Promise<Payment> =>
  //   api.get(`/payments/${id}`).then((res) => res.data),

  // Coupons - These might require authentication
  getCoupons: (params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
  }): Promise<PaginatedResponse<Coupon>> =>
    api.get('/coupons', { params }).then((res) => res.data),

  getCoupon: (id: string): Promise<Coupon> =>
    api.get(`/coupons/${id}`).then((res) => res.data),

  createCoupon: (data: Omit<Coupon, 'id' | 'usedCount' | 'createdAt' | 'updatedAt'>): Promise<Coupon> =>
    api.post('/coupons', data).then((res) => res.data),

  updateCoupon: (id: string, data: Partial<Coupon>): Promise<Coupon> =>
    api.put(`/coupons/${id}`, data).then((res) => res.data),

  deleteCoupon: (id: string): Promise<void> =>
    api.delete(`/coupons/${id}`).then(() => {}),

  // Banners
  getBanners: (): Promise<Banner[]> =>
    api.get('/banners').then((res) => {
      if (Array.isArray(res.data.banners)) {
        return res.data.banners;
      }
      return [];
    }),

  getBanner: (id: string): Promise<Banner> =>
    api.get(`/banners/${id}`).then((res) => res.data),

  createBanner: (data: Partial<Banner>): Promise<Banner> =>
    api.post('/banners', data).then((res) => res.data),

  updateBanner: (id: string, data: Partial<Banner>): Promise<Banner> =>
    api.put(`/banners/${id}`, data).then((res) => res.data),

  deleteBanner: (id: string): Promise<void> =>
    api.delete(`/banners/${id}`).then(() => {}),

  // Materials
  getMaterials: (): Promise<Material[]> => {
    return Promise.resolve(staticMaterials);
  },
  // Commented out since materials are static now
  // getMaterial: (id: string): Promise<Material> => Promise.reject('Not implemented'),
  // createMaterial: (data: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>): Promise<Material> => Promise.reject('Not implemented'),
  // updateMaterial: (id: string, data: Partial<Material>): Promise<Material> => Promise.reject('Not implemented'),
  // deleteMaterial: (id: string): Promise<void> => Promise.reject('Not implemented'),

  // Dashboard Stats - Call the actual admin-dashboard API
  getDashboardStats: (): Promise<{
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalUsers: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    averageOrderValue: number;
    lowStockProducts: number;
    recentOrders: Order[];
    topProducts: Array<{ name: string; sales: number; revenue: number }>;
  }> => {
    const token = localStorage.getItem('authToken');
    return fetch('http://localhost:3000/admin/dashboard/overview', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch(error => {
      console.error('Failed to fetch dashboard stats:', error);
      // Fallback to mock data if API fails
      return {
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 2,
        pendingOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        averageOrderValue: 0,
        lowStockProducts: 1,
        recentOrders: [],
        topProducts: []
      };
    });
  },

  // Get complete analytics data
  getDashboardAnalytics: (): Promise<{
    overview: any;
    salesSummary: Array<{ month: string; orders: number; revenue: number; averageOrderValue: number }>;
    lowStockAlerts: { products: any[]; total: number };
    recentOrders: { orders: any[]; total: number };
    topSellingProducts: any[];
    orderStatusDistribution: Array<{ status: string; count: number; percentage: number }>;
    revenueByPeriod: Array<{ period: string; revenue: number; orders: number }>;
    userGrowth: Array<{ month: string; newUsers: number; totalUsers: number }>;
  }> => {
    const token = localStorage.getItem('authToken');
    return fetch('http://localhost:3000/admin/dashboard/analytics', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch(error => {
      console.error('Failed to fetch dashboard analytics:', error);
      // Return empty data structure
      return {
        overview: {
          totalOrders: 0,
          totalRevenue: 0,
          totalUsers: 2,
          pendingOrders: 0,
          completedOrders: 0,
          cancelledOrders: 0,
          averageOrderValue: 0,
          lowStockProducts: 1
        },
        salesSummary: [],
        lowStockAlerts: { products: [], total: 0 },
        recentOrders: { orders: [], total: 0 },
        topSellingProducts: [],
        orderStatusDistribution: [],
        revenueByPeriod: [],
        userGrowth: []
      };
    });
  },

  // Get revenue by period data
  getRevenueByPeriod: (): Promise<Array<{ period: string; revenue: number; orders: number }>> => {
    const token = localStorage.getItem('authToken');
    return fetch('http://localhost:3000/admin/dashboard/revenue-by-period', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch(error => {
      console.error('Failed to fetch revenue by period:', error);
      // Fallback to mock data
      return [
        { period: 'Jan 2025', revenue: 0, orders: 0 },
        { period: 'Feb 2025', revenue: 0, orders: 0 },
        { period: 'Mar 2025', revenue: 0, orders: 0 },
        { period: 'Apr 2025', revenue: 0, orders: 0 },
        { period: 'May 2025', revenue: 0, orders: 0 },
        { period: 'Jun 2025', revenue: 0, orders: 0 },
        { period: 'Jul 2025', revenue: 0, orders: 0 },
      ];
    });
  },

  // Get order status distribution
  getOrderStatusDistribution: (): Promise<Array<{ status: string; count: number; percentage: number }>> => {
    const token = localStorage.getItem('authToken');
    return fetch('http://localhost:3000/admin/dashboard/order-status-distribution', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch(error => {
      console.error('Failed to fetch order status distribution:', error);
      return [
        { status: 'PENDING', count: 0, percentage: 0 },
        { status: 'CONFIRMED', count: 0, percentage: 0 },
        { status: 'SHIPPED', count: 0, percentage: 0 },
        { status: 'DELIVERED', count: 0, percentage: 0 },
        { status: 'CANCELLED', count: 0, percentage: 0 },
      ];
    });
  },

  // Get low stock alerts
  getLowStockAlerts: (threshold: number = 10): Promise<{ products: any[]; total: number }> => {
    const token = localStorage.getItem('authToken');
    return fetch(`http://localhost:3000/admin/dashboard/low-stock-alerts?threshold=${threshold}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .catch(error => {
      console.error('Failed to fetch low stock alerts:', error);
      return { products: [], total: 0 };
    });
  },

  // Colors Management
  getColors: (): Promise<Color[]> =>
    api.get('/backend-data/colors').then((res) => res.data),

  getColor: (id: number): Promise<Color> =>
    api.get(`/backend-data/colors/${id}`).then((res) => res.data),

  createColor: (data: Omit<Color, 'id' | 'createdAt' | 'updatedAt'>): Promise<Color> =>
    api.post('/backend-data/colors', data).then((res) => res.data),

  updateColor: (id: number, data: Partial<Color>): Promise<Color> =>
    api.patch(`/backend-data/colors/${id}`, data).then((res) => res.data),

  deleteColor: (id: number): Promise<void> =>
    api.delete(`/backend-data/colors/${id}`).then(() => {}),

  // Fabrics Management
  getFabrics: (): Promise<Fabric[]> =>
    api.get('/backend-data/fabrics').then((res) => res.data),

  getFabric: (id: number): Promise<Fabric> =>
    api.get(`/backend-data/fabrics/${id}`).then((res) => res.data),

  createFabric: (data: Omit<Fabric, 'id' | 'createdAt' | 'updatedAt'>): Promise<Fabric> =>
    api.post('/backend-data/fabrics', data).then((res) => res.data),

  updateFabric: (id: number, data: Partial<Fabric>): Promise<Fabric> =>
    api.patch(`/backend-data/fabrics/${id}`, data).then((res) => res.data),

  deleteFabric: (id: number): Promise<void> =>
    api.delete(`/backend-data/fabrics/${id}`).then(() => {}),

  // Accessory Types Management
  getAccessoryTypes: (): Promise<AccessoryType[]> =>
    api.get('/backend-data/accessory-types').then((res) => res.data),

  getAccessoryType: (id: number): Promise<AccessoryType> =>
    api.get(`/backend-data/accessory-types/${id}`).then((res) => res.data),

  createAccessoryType: (data: Omit<AccessoryType, 'id' | 'createdAt' | 'updatedAt'>): Promise<AccessoryType> =>
    api.post('/backend-data/accessory-types', data).then((res) => res.data),

  updateAccessoryType: (id: number, data: Partial<AccessoryType>): Promise<AccessoryType> =>
    api.patch(`/backend-data/accessory-types/${id}`, data).then((res) => res.data),

  deleteAccessoryType: (id: number): Promise<void> =>
    api.delete(`/backend-data/accessory-types/${id}`).then(() => {}),

  // Sizes Management
  getSizes: (): Promise<Size[]> =>
    api.get('/backend-data/sizes').then((res) => res.data),

  getSize: (id: number): Promise<Size> =>
    api.get(`/backend-data/sizes/${id}`).then((res) => res.data),

  createSize: (data: Omit<Size, 'id' | 'createdAt' | 'updatedAt'>): Promise<Size> =>
    api.post('/backend-data/sizes', data).then((res) => res.data),

  updateSize: (id: number, data: Partial<Size>): Promise<Size> =>
    api.patch(`/backend-data/sizes/${id}`, data).then((res) => res.data),

  deleteSize: (id: number): Promise<void> =>
    api.delete(`/backend-data/sizes/${id}`).then(() => {}),

  // Fit Types Management
  getFitTypes: (): Promise<FitType[]> =>
    api.get('/backend-data/fit-types').then((res) => res.data),

  getFitType: (id: number): Promise<FitType> =>
    api.get(`/backend-data/fit-types/${id}`).then((res) => res.data),

  createFitType: (data: Omit<FitType, 'id' | 'createdAt' | 'updatedAt'>): Promise<FitType> =>
    api.post('/backend-data/fit-types', data).then((res) => res.data),

  updateFitType: (id: number, data: Partial<FitType>): Promise<FitType> =>
    api.patch(`/backend-data/fit-types/${id}`, data).then((res) => res.data),

  deleteFitType: (id: number): Promise<void> =>
    api.delete(`/backend-data/fit-types/${id}`).then(() => {}),

  // Sleeve Types Management
  getSleeveTypes: (): Promise<SleeveType[]> =>
    api.get('/backend-data/sleeve-types').then((res) => res.data),

  getSleeveType: (id: number): Promise<SleeveType> =>
    api.get(`/backend-data/sleeve-types/${id}`).then((res) => res.data),

  createSleeveType: (data: Omit<SleeveType, 'id' | 'createdAt' | 'updatedAt'>): Promise<SleeveType> =>
    api.post('/backend-data/sleeve-types', data).then((res) => res.data),

  updateSleeveType: (id: number, data: Partial<SleeveType>): Promise<SleeveType> =>
    api.patch(`/backend-data/sleeve-types/${id}`, data).then((res) => res.data),

  deleteSleeveType: (id: number): Promise<void> =>
    api.delete(`/backend-data/sleeve-types/${id}`).then(() => {}),

  // Patterns Management
  getPatterns: (): Promise<Pattern[]> =>
    api.get('/backend-data/patterns').then((res) => res.data),

  getPattern: (id: number): Promise<Pattern> =>
    api.get(`/backend-data/patterns/${id}`).then((res) => res.data),

  createPattern: (data: Omit<Pattern, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pattern> =>
    api.post('/backend-data/patterns', data).then((res) => res.data),

  updatePattern: (id: number, data: Partial<Pattern>): Promise<Pattern> =>
    api.patch(`/backend-data/patterns/${id}`, data).then((res) => res.data),

  deletePattern: (id: number): Promise<void> =>
    api.delete(`/backend-data/patterns/${id}`).then(() => {}),

  bulkUploadProducts: (formData: FormData): Promise<any> =>
    api.post('/products/bulk-upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),

  // Photo upload for products
  uploadProductPhotos: (productId: string, formData: FormData): Promise<any> => {
    // Always use the real endpoint
    return api.post('/products/upload-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  },

  // Delete product photo
  deleteProductPhoto: (productId: string, photoId: string): Promise<void> => {
    // Check if we're using JSON Server (mock mode) or real backend
    const isMockMode = window.location.hostname === 'localhost' && (window.location.port === '5173' || window.location.port === '3000');
    
    if (isMockMode) {
      // Mock delete for development with JSON Server
      console.log('🔄 Mock mode: Simulating photo delete');
      return new Promise((resolve) => {
        setTimeout(() => {
          console.log('✅ Mock delete successful for photo ID:', photoId);
          resolve();
        }, 500); // Simulate network delay
      });
    } else {
      // Real backend delete
      return api.delete(`/products/${productId}/photos/${photoId}`).then(() => {});
    }
  },

  // Alternative delete photo method
  deleteProductPhotoAlternative: (productId: string, photoId: string): Promise<void> => {
    const endpoints = [
      `/products/${productId}/photos/${photoId}`,
      `/products/delete-image/${photoId}`,
      `/products/${productId}/images/${photoId}`,
      `/images/${photoId}`
    ];
    
    const tryDelete = async (endpoint: string) => {
      try {
        await api.delete(endpoint);
        console.log(`✅ Photo deleted successfully via ${endpoint}`);
        return;
      } catch (error) {
        console.log(`❌ Failed to delete via ${endpoint}:`, error.response?.status);
        throw error;
      }
    };
    
    // Try each endpoint until one works
    return endpoints.reduce((promise, endpoint) => {
      return promise.catch(() => tryDelete(endpoint));
    }, tryDelete(endpoints[0]));
  },

  // Alternative photo upload method (if the above doesn't work)
  uploadProductPhotosAlternative: (productId: string, formData: FormData): Promise<any> => {
    console.log('📤 Alternative photo upload for product ID:', productId);
    
    // Try different endpoint patterns
    const endpoints = [
      '/products/upload-images',
      `/products/${productId}/images`,
      `/products/${productId}/upload`,
      `/upload/products/${productId}`,
      `/products/${productId}/media`
    ];
    
    const tryUpload = async (endpoint: string) => {
      try {
        const response = await api.post(endpoint, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        console.log(`✅ Photo upload successful via ${endpoint}:`, response.data);
        return response.data;
      } catch (error) {
        console.log(`❌ Failed via ${endpoint}:`, error.response?.status);
        throw error;
      }
    };
    
    // Try each endpoint until one works
    return endpoints.reduce((promise, endpoint) => {
      return promise.catch(() => tryUpload(endpoint));
    }, tryUpload(endpoints[0]));
  },

  deleteProductImage: (productId: number | string, imageId: number | string) =>
    api.delete(`/products/${productId}/images/${imageId}`),

  getAdminOrders: (params?: { status?: string; limit?: number; page?: number }): Promise<any> =>
    api.get('/orders/admin', { params }).then((res) => res.data),

  // Delivery Boys Management
  // Get all delivery boys (admin only)
  getDeliveryBoys: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    isAvailable?: boolean;
  }): Promise<PaginatedResponse<DeliveryBoy>> =>
    api.get('/delivery-boys', { params }).then((res) => {
      // Handle different response structures
      if (Array.isArray(res.data)) {
        return {
          data: res.data,
          total: res.data.length,
          page: 1,
          limit: res.data.length,
          totalPages: 1
        };
      } else if (res.data && Array.isArray(res.data.data)) {
        return res.data;
      } else {
        console.warn('Unexpected delivery boys response structure:', res.data);
        return {
          data: [],
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0
        };
      }
    }),

  // Get delivery boy by ID
  getDeliveryBoy: (id: string): Promise<DeliveryBoy> =>
    api.get(`/delivery-boys/${id}`).then((res) => res.data),

  // Create delivery boy (admin only)
  createDeliveryBoy: (data: CreateDeliveryBoyData): Promise<DeliveryBoy> =>
    api.post('/delivery-boys', data).then((res) => res.data),

  // Update delivery boy
  updateDeliveryBoy: (id: string, data: UpdateDeliveryBoyData): Promise<DeliveryBoy> =>
    api.patch(`/delivery-boys/${id}`, data).then((res) => res.data),

  // Delete delivery boy (admin only)
  deleteDeliveryBoy: (id: string): Promise<void> =>
    api.delete(`/delivery-boys/${id}`).then(() => {}),

  // Delivery boy login
  deliveryBoyLogin: (credentials: DeliveryBoyLoginCredentials): Promise<DeliveryBoyAuthResponse> =>
    api.post('/delivery-boys/login', credentials).then((res) => res.data),

  // Update delivery boy availability
  updateDeliveryBoyAvailability: (id: string, isAvailable: boolean): Promise<DeliveryBoy> =>
    api.patch(`/delivery-boys/${id}/availability`, { isAvailable }).then((res) => res.data),

  // Update delivery boy location
  updateDeliveryBoyLocation: (id: string, location: { latitude: number; longitude: number }): Promise<DeliveryBoy> =>
    api.patch(`/delivery-boys/${id}/location`, location).then((res) => res.data),

  // Update delivery boy status
  updateDeliveryBoyStatus: (id: string, status: string): Promise<DeliveryBoy> =>
    api.patch(`/delivery-boys/${id}/status`, { status }).then((res) => res.data),

  // Get available delivery boys
  getAvailableDeliveryBoys: (): Promise<DeliveryBoy[]> =>
    api.get('/delivery-boys/available').then((res) => {
      if (Array.isArray(res.data)) {
        return res.data;
      } else if (res.data && Array.isArray(res.data.data)) {
        return res.data.data;
      } else {
        console.warn('Unexpected available delivery boys response structure:', res.data);
        return [];
      }
    }),
};

export async function updateDeliveryBoyStatus(id: string | number, status: string) {
  return api.patch(`/delivery-boys/${id}/status`, { status });
}

// Deliveries API
export const getDeliveries = async (deliveryBoyId?: number) => {
  const token = localStorage.getItem('adminToken');
  const url = deliveryBoyId ? `/deliveries?deliveryBoyId=${deliveryBoyId}` : '/deliveries';
  const res = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Cache-Control': 'no-cache',
    },
    cache: 'no-store',
  });
  if (res.status === 304) return [];
  if (!res.ok) throw new Error('Failed to fetch deliveries');
  return await res.json();
};export const getAssignedDeliveries = async (deliveryBoyId: number) => {
  const token = localStorage.getItem('adminToken');
  const url = `/deliveries/assigned?deliveryBoyId=${deliveryBoyId}`;
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch assigned deliveries');
  return await res.json();
};

export const getCompletedDeliveries = async (deliveryBoyId: number) => {
  const token = localStorage.getItem('adminToken');
  const url = `/deliveries/completed?deliveryBoyId=${deliveryBoyId}`;
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch completed deliveries');
  return await res.json();
};

export const getDeliveryById = async (id: number) => {
  const token = localStorage.getItem('adminToken');
  const url = `/deliveries/${id}`;
  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch delivery details');
  return await res.json();
};

export const deleteDelivery = async (id: number) => {
  const token = localStorage.getItem('adminToken');
  const url = `/deliveries/${id}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to delete delivery');
  return await res.json();
};

export const updateDeliveryStatus = async (id: number, status: string) => {
  const token = localStorage.getItem('adminToken');
  const url = `/deliveries/${id}/status`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update delivery status');
  return await res.json();
};

export const updateDeliveryLocation = async (
  id: number,
  pickupLatitude: number | null,
  pickupLongitude: number | null,
  deliveryLatitude: number | null,
  deliveryLongitude: number | null
) => {
  const token = localStorage.getItem('adminToken');
  const url = `/deliveries/${id}/location`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pickupLatitude, pickupLongitude, deliveryLatitude, deliveryLongitude }),
  });
  if (!res.ok) throw new Error('Failed to update delivery location');
  return await res.json();
};

// Delivery Boy Payments API
export interface DeliveryBoyPayment {
  id: string;
  deliveryBoyId: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  // Add more fields as needed
}

export interface DeliveryBoyPaymentStats {
  totalPayments: number;
  totalAmount: number;
  totalCommissions: number;
  totalWithdrawals: number;
  pendingWithdrawals: number;
  periodStats: Array<{
    period: string;
    payments: number;
    amount: number;
  }>;
}

export interface DeliveryBoyWithdrawal {
  id: string;
  deliveryBoyId: string;
  amount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  // Add more fields as needed
}

export async function getDeliveryBoyPayments(params?: {
  deliveryBoyId?: string | number;
  type?: string;
  status?: string;
  limit?: number;
  page?: number;
}) {
  const response = await api.get('/admin/dashboard/delivery-boy-payments', { params });
  return response.data;
}

export async function getDeliveryBoyPaymentStats(params?: { period?: string }) {
  const response = await api.get('/admin/dashboard/delivery-boy-payments/stats', { params });
  return response.data;
}

export async function getPendingDeliveryBoyWithdrawals(params?: { limit?: number; page?: number }) {
  const response = await api.get('/admin/dashboard/delivery-boy-payments/withdrawals', { params });
  return response.data;
}

// Admin Dashboard API Integrations
export async function getDashboardOverview() {
  const response = await api.get('/admin/dashboard/overview');
  return response.data;
}

export async function getDashboardSalesSummary(params) {
  const response = await api.get('/admin/dashboard/sales-summary', { params });
  return response.data;
}

export async function getDashboardLowStockAlerts(params) {
  const response = await api.get('/admin/dashboard/low-stock-alerts', { params });
  return response.data;
}

export async function getDashboardRecentOrders(params) {
  const response = await api.get('/admin/dashboard/recent-orders', { params });
  return response.data;
}

export async function getDashboardTopSellingProducts(params) {
  const response = await api.get('/admin/dashboard/top-selling-products', { params });
  return response.data;
}

export async function getDashboardOrderStatusDistribution(params) {
  const response = await api.get('/admin/dashboard/order-status-distribution', { params });
  return response.data;
}

export async function getDashboardRevenueByPeriod(params) {
  const response = await api.get('/admin/dashboard/revenue-by-period', { params });
  return response.data;
}

export async function getDashboardUserGrowth(params) {
  const response = await api.get('/admin/dashboard/user-growth', { params });
  return response.data;
}

export async function getDashboardAnalytics(params) {
  const response = await api.get('/admin/dashboard/analytics', { params });
  return response.data;
}

export async function getDashboardOrdersReport(params) {
  const response = await api.get('/admin/dashboard/report/orders', { params });
  return response.data;
}

export async function exportDashboardOrdersReportCSV(params) {
  const response = await api.get('/admin/dashboard/report/orders/csv', { params, responseType: 'blob' });
  return response.data;
}

export async function exportDashboardOrdersReportPDF(params) {
  const response = await api.get('/admin/dashboard/report/orders/pdf', { params, responseType: 'blob' });
  return response.data;
}

export async function approveDeliveryBoyWithdrawal(id) {
  const response = await api.patch(`/admin/dashboard/delivery-boy-payments/${id}/approve`);
  return response.data;
}

export async function rejectDeliveryBoyWithdrawal(id) {
  const response = await api.patch(`/admin/dashboard/delivery-boy-payments/${id}/reject`);
  return response.data;
}

export async function updateDeliveryBoyCommissionRate(id, data) {
  const response = await api.patch(`/admin/dashboard/delivery-boys/${id}/commission-rate`, data);
  return response.data;
}

export async function addDeliveryBoyBonus(id, data) {
  const response = await api.post(`/admin/dashboard/delivery-boys/${id}/bonus`, data);
  return response.data;
}

export async function addDeliveryBoyPenalty(id, data) {
  const response = await api.post(`/admin/dashboard/delivery-boys/${id}/penalty`, data);
  return response.data;
}

export default api; 

