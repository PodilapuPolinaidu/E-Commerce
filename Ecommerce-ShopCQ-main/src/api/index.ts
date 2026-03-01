import axios from 'axios';

// Helper function to get image URL
export const getImageUrl = (imagePath: string): string => {
  if (!imagePath) return '/placeholder.jpg';
  if (imagePath.startsWith('http')) return imagePath;
  if (imagePath.startsWith('/')) return imagePath; // Use relative path for proxy

  // For uploads/products/... paths, use direct backend URL
  if (imagePath.startsWith('uploads/')) {
    return `http://localhost:3000/${imagePath}`; // Direct connection to backend
  }

  // For other relative paths
  return `/${imagePath}`;
};

export const getImageSource = (image: ProductImage, productId: number): string => {
  if (!image || !image.imagePath) return '/placeholder.jpg';

  // If it's already a full URL, return as is
  if (image.imagePath.startsWith('http')) return image.imagePath;

  // If it's a relative path starting with /, return as is
  if (image.imagePath.startsWith('/')) return image.imagePath;

  // For uploads/products/... paths, use direct backend URL
  if (image.imagePath.startsWith('uploads/')) {
    return `http://localhost:3000/${image.imagePath}`; // Direct connection to backend
  }

  // For other relative paths
  return `/${image.imagePath}`;
};

// API base configuration
const api = axios.create({
  baseURL: 'http://localhost:3000', // Direct connection to backend (no /api prefix)
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add debugging to see what URLs are being called
api.interceptors.request.use(
  (config) => {
    console.log('🌐 Making API request to:', config.baseURL + config.url);
    console.log('🌐 Full URL:', config.url);
    console.log('🌐 Method:', config.method);
    console.log('🌐 Data:', config.data);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔐 Using stored auth token');
    } else {
      console.warn('⚠️ No auth token found in localStorage. Some endpoints may return 403 Forbidden.');
      console.log('💡 To fix this, please log in or check if the backend requires authentication.');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    console.log('✅ API response received:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API request failed:', error.message);
    console.error('❌ Error details:', error.response?.status, error.response?.data);
    if (error.response?.status === 401) {
      // Only clear token — DO NOT auto-redirect. Let individual pages/contexts handle auth state.
      // The global redirect was causing public pages (e.g. Product Detail) to redirect to login
      // when background API calls (cart, wishlist) returned 401 for unauthenticated users.
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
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
  id: number;
  productName: string;
  status: string;
  stockQuantity: number;
  price: string;
  discountPrice?: string;
  description: string;
  createdAt: string;
  images: ProductImage[];
  categoryId: number;
  subCategoryId: number;
  category?: Category;
  subcategory?: SubCategory;
  // Additional fields from your backend
  sizes?: string[];
  colors?: string[];
  sizeIds?: number[];
  colorIds?: number[];
  brand?: string;
  material?: string;
  fabric?: string;
  gender?: string;
  productType?: string;
  sleeveType?: string;
  fitType?: string;
  pattern?: string;
  accessoryType?: string;
  isFeatured?: boolean;
  soldCount?: number;
  sku?: string;
}

export interface Category {
  id: number;
  name: string;
  isActive: boolean;
  subcategories?: SubCategory[];
}

export interface SubCategory {
  id: number;
  name: string;
  categoryId?: number; // Backend field
  category?: Category; // Frontend interface
  gender: string;
  isActive: boolean;
}

export interface CartItem {
  productId: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface CartResponse {
  id: number;
  userId: number;
  items: Array<{
    id: number;
    productId: number;
    quantity: number;
    size?: string;
    color?: string;
    product: Product;
  }>;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutRequest {
  addressId: number;
  items: Array<{
    productId: number;
    quantity: number;
    size?: string;
    color?: string;
  }>;
  couponId?: number;
  paymentMethod: string;
  paymentProvider: string;
  notes?: string;
  paymentStatus: string;
}

export interface Order {
  id: number;
  userId: number;
  addressId: number;
  subtotal: string;
  tax: string;
  shipping: string;
  discount: string;
  totalAmount: string;
  status: string;
  paymentStatus: string;
  couponId?: number;
  couponDiscount?: string;
  notes?: string;
  trackingNumber?: string | null;
  estimatedDelivery?: string | null;
  createdAt: string;
  updatedAt: string;
  orderItems?: Array<any>;
  payments?: Array<any>;
}

// Backend Data Management Interfaces
export interface Color {
  id: number;
  name: string;
  hexCode?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Fabric {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccessoryType {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Size {
  id: number;
  name: string;
  category?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FitType {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SleeveType {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pattern {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BackendData {
  colors: Color[];
  fabrics: Fabric[];
  accessoryTypes: AccessoryType[];
  sizes: Size[];
  fitTypes: FitType[];
  sleeveTypes: SleeveType[];
  patterns: Pattern[];
}

// Auth API
export const authAPI = {
  login: async (data: LoginRequest): Promise<{ user: User; token: string }> => {
    const response = await api.post('/auth/login', data);
    const { token, user } = response.data as { token: string; user: User };
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    return { token, user };
  },

  register: async (data: RegisterRequest): Promise<{ user: User; token: string }> => {
    const response = await api.post('/auth/register', data);
    const { token, user } = response.data as { token: string; user: User };
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    return { token, user };
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  getCurrentUser: async (): Promise<User> => {
    // Since /user/me endpoint doesn't exist, get user from localStorage
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('No user found');
    }
    return JSON.parse(userStr) as User;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    // Since /user/update endpoint doesn't exist, update localStorage
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      throw new Error('No user found');
    }
    const user = JSON.parse(userStr) as User;
    const updatedUser = { ...user, ...data };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    return updatedUser;
  },
};

// Products API
export const productsAPI = {
  getAll: async (filters?: any): Promise<Product[]> => {
    // Clean filters to remove unwanted properties and format arrays correctly
    const cleanFilters: any = {};

    if (filters) {
      // Map frontend filter names to backend field names
      const filterMapping: Record<string, string> = {
        categoryId: 'categoryId',
        subcategoryId: 'subcategoryId',
        gender: 'gender',
        sizeIds: 'sizeIds',
        colorIds: 'colorIds',
        sleeveTypeId: 'sleeveTypeId', // Backend expects singular
        fitTypeId: 'fitTypeId', // Backend expects singular
        patternId: 'patternId', // Backend expects singular
        fabricId: 'fabricId', // Backend expects singular
        accessoryType: 'accessoryType',
        material: 'material',
        brand: 'brand',
        isFeatured: 'isFeatured',
        minPrice: 'minPrice',
        maxPrice: 'maxPrice',
        search: 'search',
        productType: 'productType',
        warrantyPeriod: 'warrantyPeriod'
      };

      Object.entries(filters).forEach(([key, value]) => {
        // Skip unwanted properties
        if (key === 'category' || key === 'subcategory') {
          return;
        }

        if (value !== undefined && value !== null && value !== '') {
          // Map to backend field name
          const backendField = filterMapping[key] || key;

          if (Array.isArray(value)) {
            // Keep arrays as arrays for backend (colorIds, sizeIds)
            cleanFilters[backendField] = value;
          } else {
            cleanFilters[backendField] = value;
          }
        }
      });
    }

    // Try GET first, then POST if it fails (for array parameters)
    let responseData: any;
    try {
      // First try GET with simple parameters
      const simpleFilters: any = {};
      Object.entries(cleanFilters).forEach(([key, value]) => {
        if (!Array.isArray(value)) {
          simpleFilters[key] = value;
        }
      });

      const queryParams = new URLSearchParams();
      Object.entries(simpleFilters).forEach(([key, value]) => {
        queryParams.append(key, value.toString());
      });

      const getUrl = `/products?${queryParams.toString()}`;
      const getResponse = await api.get(getUrl);
      responseData = getResponse.data;
    } catch (error: any) {
      console.log('❌ GET request failed, trying POST with JSON body...');

      // If GET fails, try POST with JSON body for array parameters
      const postUrl = '/products';
      const postResponse = await api.post(postUrl, cleanFilters);
      responseData = postResponse.data;
    }

    // The API returns {products: [...]}
    const products = responseData.products || [];

    if (!Array.isArray(products)) {
      console.error('❌ Products is not an array:', products);
      return [];
    }

    // Fix image URLs for products that have API image paths
    const fixedProducts = products.map((product: Product) => {
      if (product.images && product.images.length > 0) {
        product.images = product.images.map((image: any) => {
          // If image path starts with /uploads/, replace with local images
          if (image.imagePath && image.imagePath.startsWith('/uploads/')) {
            // Map to local images based on product ID
            const localImages = ['uploads/products/t1.jpg', 'uploads/products/tee.jpg', 'uploads/products/denim.jpg', 'uploads/products/sweater.jpeg'];
            const imageIndex = (product.id - 1) % localImages.length;
            image.imagePath = localImages[imageIndex];
          }
          return image;
        });
      }
      return product;
    });

    return fixedProducts;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await api.get(`/products/${id}`);
    return response.data as Product;
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await api.get('/categories');
    const responseData = response.data as any;
    const categories = (responseData.data || responseData) as any[];

    // Transform the API response to match our interface
    return categories.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      isActive: cat.isActive,
      subcategories: cat.subcategories || []
    }));
  },

  getSubCategories: async (): Promise<SubCategory[]> => {
    const response = await api.get('/categories/subcategories');
    const responseData = response.data as any;
    const subcategories = (responseData.data || responseData) as any[];

    // Transform the API response to match our interface
    return subcategories.map((sub: any) => ({
      id: sub.id,
      name: sub.name,
      categoryId: sub.categoryId, // Backend field
      gender: sub.gender, // Ensure gender is included
      isActive: sub.isActive !== false, // Default to true if not specified
      category: sub.category ? {
        id: sub.category.id,
        name: sub.category.name,
        isActive: sub.category.isActive
      } : undefined
    }));
  },

  getSubCategoriesByCategory: async (categoryId: number): Promise<SubCategory[]> => {
    const response = await api.get(`/categories/${categoryId}/subcategories`);
    const responseData = response.data as any;
    const subcategories = (responseData.data || responseData) as any[];

    // Transform the API response to match our interface
    return subcategories.map((sub: any) => ({
      id: sub.id,
      name: sub.name,
      categoryId: sub.categoryId, // Backend field
      gender: sub.gender, // Ensure gender is included
      isActive: sub.isActive !== false, // Default to true if not specified
      category: sub.category ? {
        id: sub.category.id,
        name: sub.category.name,
        isActive: sub.category.isActive
      } : undefined
    }));
  },
};

// Cart API
export const cartAPI = {
  getCart: async (): Promise<CartResponse> => {
    try {
      const response = await api.get('/cart');
      // If response is an array, wrap it in a CartResponse-like object
      if (Array.isArray(response.data)) {
        return {
          id: 0,
          userId: 0,
          items: response.data,
          total: response.data.reduce((sum, item) => sum + (item.product?.discountPrice ? parseFloat(item.product.discountPrice) : parseFloat(item.product.price)) * item.quantity, 0),
          createdAt: '',
          updatedAt: ''
        };
      }
      return response.data as CartResponse;
    } catch (error: any) {
      if (error.response?.status === 401) {
        // Return empty cart for unauthenticated users
        return {
          id: 0,
          userId: 0,
          items: [],
          total: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }
      throw error;
    }
  },

  addToCart: async (item: CartItem): Promise<CartResponse> => {
    try {
      const response = await api.post('/cart', item);
      return response.data as CartResponse;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Please log in to add items to cart');
      }
      throw error;
    }
  },

  updateCartItem: async (itemId: number, quantity: number): Promise<CartResponse> => {
    try {
      const response = await api.put(`/cart/${itemId}`, { quantity });
      return response.data as CartResponse;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Please log in to update cart');
      }
      throw error;
    }
  },

  removeFromCart: async (itemId: number): Promise<CartResponse> => {
    try {
      const response = await api.delete(`/cart/${itemId}`);
      return response.data as CartResponse;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Please log in to remove items from cart');
      }
      throw error;
    }
  },

  clearCart: async (): Promise<void> => {
    await api.delete('/cart');
  },
};

// Wishlist API
export const wishlistAPI = {
  getWishlist: async () => {
    try {
      console.log('🔍 Fetching wishlist from API...');
      const response = await api.get('/wishlist');
      console.log('✅ Wishlist API response:', response.data);
      return response.data || [];
    } catch (error) {
      console.error('❌ Error fetching wishlist:', error);
      // Fallback to mock or empty wishlist
      return [];
    }
  },

  addToWishlist: async (item: { productId: number | string } | { productId?: number | string }) => {
    try {
      // Ensure productId is a number
      const productId = typeof item.productId === 'string' ? parseInt(item.productId, 10) : item.productId;
      if (!productId || productId <= 0 || isNaN(productId)) {
        throw new Error('Product ID must be a positive number');
      }
      const requestData = { productId };

      console.log('➕ Adding to wishlist via API:', requestData);
      const response = await api.post('/wishlist', requestData);
      console.log('✅ Add to wishlist API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error adding to wishlist:', error);
      // Fallback: do nothing
      return null;
    }
  },

  removeFromWishlist: async (itemId: number | string) => {
    try {
      // Ensure itemId is a number
      const numericItemId = typeof itemId === 'string' ? parseInt(itemId, 10) : itemId;
      console.log('🗑️ Removing from wishlist via API, itemId:', numericItemId);
      // Use the correct endpoint: DELETE /wishlist/{id}
      await api.delete(`/wishlist/${numericItemId}`);
      console.log('✅ Remove from wishlist API success');
    } catch (error) {
      console.error('❌ Error removing from wishlist:', error);
      // Fallback: do nothing
    }
  },

  removeFromWishlistByProductId: async (productId: number | string) => {
    try {
      // Ensure productId is a number
      const numericProductId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
      if (!numericProductId || numericProductId <= 0 || isNaN(numericProductId)) {
        throw new Error('Product ID must be a positive number');
      }
      console.log('🗑️ Removing from wishlist by productId via API:', numericProductId);
      // Use the endpoint: DELETE /wishlist/product/{productId}
      await api.delete(`/wishlist/product/${numericProductId}`);
      console.log('✅ Remove from wishlist by productId API success');
    } catch (error) {
      console.error('❌ Error removing from wishlist by productId:', error);
      // Fallback: do nothing
    }
  },

  clearWishlist: async () => {
    try {
      console.log('🧹 Clearing wishlist via API...');
      await api.delete('/wishlist');
      console.log('✅ Clear wishlist API success');
    } catch (error) {
      console.error('❌ Error clearing wishlist:', error);
      // Fallback: do nothing
    }
  },

  getWishlistCount: async () => {
    try {
      const response = await api.get('/wishlist/count');
      return response.data;
    } catch (error) {
      console.error('❌ Error getting wishlist count:', error);
      return 0;
    }
  },

  checkIfInWishlist: async (productId: number | string) => {
    try {
      // Ensure productId is a number
      const numericProductId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
      if (!numericProductId || numericProductId <= 0 || isNaN(numericProductId)) {
        throw new Error('Product ID must be a positive number');
      }
      const response = await api.get(`/wishlist/check/${numericProductId}`);
      return response.data;
    } catch (error) {
      console.error('❌ Error checking wishlist status:', error);
      return false;
    }
  },

  moveToCart: async (wishlistId: number | string) => {
    try {
      // Ensure wishlistId is a number
      const numericWishlistId = typeof wishlistId === 'string' ? parseInt(wishlistId, 10) : wishlistId;
      const response = await api.post(`/wishlist/${numericWishlistId}/move-to-cart`);
      return response.data;
    } catch (error) {
      console.error('❌ Error moving item to cart:', error);
      throw error;
    }
  },
};

// Checkout API
export const checkoutAPI = {
  createOrder: async (data: CheckoutRequest): Promise<Order> => {
    try {
      const response = await api.post('/orders', data);
      return response.data as Order;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Please log in to place an order');
      }
      throw error;
    }
  },

  getOrders: async (): Promise<Order[]> => {
    try {
      const response = await api.get('/orders');
      const data: any = response.data;
      if (Array.isArray(data)) {
        return data as Order[];
      } else if (data && Array.isArray(data.orders)) {
        return data.orders as Order[];
      } else {
        return [];
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Please log in to view orders');
      }
      throw error;
    }
  },

  getOrderById: async (orderId: number): Promise<Order> => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data as Order;
  },
};

// Banners API (mock)
export const bannersAPI = {
  getAll: async () => {
    try {
      console.log('🔄 Fetching banners from API...');
      const response = await api.get('/banners');
      console.log('✅ Banners API response:', response.data);

      // Handle different response formats
      let banners = response.data;
      if (response.data && typeof response.data === 'object' && 'banners' in response.data) {
        banners = (response.data as any).banners;
      } else if (response.data && Array.isArray(response.data)) {
        banners = response.data;
      }

      if (Array.isArray(banners) && banners.length > 0) {
        console.log(`📦 Found ${banners.length} banners from API`);
        return banners;
      } else {
        throw new Error('No banners found in API response');
      }
    } catch (error) {
      console.error('❌ Error in bannersAPI.getAll, using mock data:', error);
      // Return enhanced mock banner data
      return [
        {
          id: 1,
          title: "Summer Sale",
          subtitle: "Up to 50% off on selected items",
          imageUrl: "/images/b1.jpg",
          link: "/products"
        },
        {
          id: 2,
          title: "New Collection",
          subtitle: "Discover the latest trends",
          imageUrl: "/images/b2.jpg",
          link: "/products"
        },
        {
          id: 3,
          title: "Free Shipping",
          subtitle: "On orders over ₹999",
          imageUrl: "/images/b3.jpg",
          link: "/products"
        },
        {
          id: 4,
          title: "Trending Now",
          subtitle: "Shop the hottest styles",
          imageUrl: "/images/b4.jpg",
          link: "/products"
        }
      ];
    }
  }
};

// Backend Data Management API
export const backendDataAPI = {
  // Colors API
  colors: {
    getAll: async (): Promise<Color[]> => {
      const response = await api.get('/backend-data/colors');
      return response.data as Color[];
    },

    getById: async (id: number): Promise<Color> => {
      const response = await api.get(`/backend-data/colors/${id}`);
      return response.data as Color;
    },

    create: async (data: Omit<Color, 'id' | 'createdAt' | 'updatedAt'>): Promise<Color> => {
      const response = await api.post('/backend-data/colors', data);
      return response.data as Color;
    },

    createBulk: async (data: Omit<Color, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Color[]> => {
      const response = await api.post('/backend-data/colors/bulk', data);
      return response.data as Color[];
    },

    update: async (id: number, data: Partial<Omit<Color, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Color> => {
      const response = await api.patch(`/backend-data/colors/${id}`, data);
      return response.data as Color;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/colors/${id}`);
    },
  },

  // Fabrics API
  fabrics: {
    getAll: async (): Promise<Fabric[]> => {
      const response = await api.get('/backend-data/fabrics');
      return response.data as Fabric[];
    },

    getById: async (id: number): Promise<Fabric> => {
      const response = await api.get(`/backend-data/fabrics/${id}`);
      return response.data as Fabric;
    },

    create: async (data: Omit<Fabric, 'id' | 'createdAt' | 'updatedAt'>): Promise<Fabric> => {
      const response = await api.post('/backend-data/fabrics', data);
      return response.data as Fabric;
    },

    update: async (id: number, data: Partial<Omit<Fabric, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Fabric> => {
      const response = await api.patch(`/backend-data/fabrics/${id}`, data);
      return response.data as Fabric;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/fabrics/${id}`);
    },
  },

  // Accessory Types API
  accessoryTypes: {
    getAll: async (): Promise<AccessoryType[]> => {
      const response = await api.get('/backend-data/accessory-types');
      return response.data as AccessoryType[];
    },

    getById: async (id: number): Promise<AccessoryType> => {
      const response = await api.get(`/backend-data/accessory-types/${id}`);
      return response.data as AccessoryType;
    },

    create: async (data: Omit<AccessoryType, 'id' | 'createdAt' | 'updatedAt'>): Promise<AccessoryType> => {
      const response = await api.post('/backend-data/accessory-types', data);
      return response.data as AccessoryType;
    },

    update: async (id: number, data: Partial<Omit<AccessoryType, 'id' | 'createdAt' | 'updatedAt'>>): Promise<AccessoryType> => {
      const response = await api.patch(`/backend-data/accessory-types/${id}`, data);
      return response.data as AccessoryType;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/accessory-types/${id}`);
    },
  },

  // Sizes API
  sizes: {
    getAll: async (): Promise<Size[]> => {
      const response = await api.get('/backend-data/sizes');
      return response.data as Size[];
    },

    getById: async (id: number): Promise<Size> => {
      const response = await api.get(`/backend-data/sizes/${id}`);
      return response.data as Size;
    },

    create: async (data: Omit<Size, 'id' | 'createdAt' | 'updatedAt'>): Promise<Size> => {
      const response = await api.post('/backend-data/sizes', data);
      return response.data as Size;
    },

    update: async (id: number, data: Partial<Omit<Size, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Size> => {
      const response = await api.patch(`/backend-data/sizes/${id}`, data);
      return response.data as Size;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/sizes/${id}`);
    },
  },

  // Fit Types API
  fitTypes: {
    getAll: async (): Promise<FitType[]> => {
      const response = await api.get('/backend-data/fit-types');
      return response.data as FitType[];
    },

    getById: async (id: number): Promise<FitType> => {
      const response = await api.get(`/backend-data/fit-types/${id}`);
      return response.data as FitType;
    },

    create: async (data: Omit<FitType, 'id' | 'createdAt' | 'updatedAt'>): Promise<FitType> => {
      const response = await api.post('/backend-data/fit-types', data);
      return response.data as FitType;
    },

    createBulk: async (data: Omit<FitType, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<FitType[]> => {
      const response = await api.post('/backend-data/fit-types/bulk', data);
      return response.data as FitType[];
    },

    update: async (id: number, data: Partial<Omit<FitType, 'id' | 'createdAt' | 'updatedAt'>>): Promise<FitType> => {
      const response = await api.patch(`/backend-data/fit-types/${id}`, data);
      return response.data as FitType;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/fit-types/${id}`);
    },
  },

  // Sleeve Types API
  sleeveTypes: {
    getAll: async (): Promise<SleeveType[]> => {
      const response = await api.get('/backend-data/sleeve-types');
      return response.data as SleeveType[];
    },

    getById: async (id: number): Promise<SleeveType> => {
      const response = await api.get(`/backend-data/sleeve-types/${id}`);
      return response.data as SleeveType;
    },

    create: async (data: Omit<SleeveType, 'id' | 'createdAt' | 'updatedAt'>): Promise<SleeveType> => {
      const response = await api.post('/backend-data/sleeve-types', data);
      return response.data as SleeveType;
    },

    createBulk: async (data: Omit<SleeveType, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<SleeveType[]> => {
      const response = await api.post('/backend-data/sleeve-types/bulk', data);
      return response.data as SleeveType[];
    },

    update: async (id: number, data: Partial<Omit<SleeveType, 'id' | 'createdAt' | 'updatedAt'>>): Promise<SleeveType> => {
      const response = await api.patch(`/backend-data/sleeve-types/${id}`, data);
      return response.data as SleeveType;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/sleeve-types/${id}`);
    },
  },

  // Patterns API
  patterns: {
    getAll: async (): Promise<Pattern[]> => {
      const response = await api.get('/backend-data/patterns');
      return response.data as Pattern[];
    },

    getById: async (id: number): Promise<Pattern> => {
      const response = await api.get(`/backend-data/patterns/${id}`);
      return response.data as Pattern;
    },

    create: async (data: Omit<Pattern, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pattern> => {
      const response = await api.post('/backend-data/patterns', data);
      return response.data as Pattern;
    },

    createBulk: async (data: Omit<Pattern, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Pattern[]> => {
      const response = await api.post('/backend-data/patterns/bulk', data);
      return response.data as Pattern[];
    },

    update: async (id: number, data: Partial<Omit<Pattern, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Pattern> => {
      const response = await api.patch(`/backend-data/patterns/${id}`, data);
      return response.data as Pattern;
    },

    delete: async (id: number): Promise<void> => {
      await api.delete(`/backend-data/patterns/${id}`);
    },
  },

  // Get all backend data at once
  getAll: async (): Promise<BackendData> => {
    const response = await api.get('/backend-data/all');
    return response.data as BackendData;
  },
};

// Helper function to get a fresh admin token
export const getAdminToken = async (): Promise<string> => {
  try {
    console.log('🔐 Attempting to get fresh admin token...');
    const response = await authAPI.login({
      email: 'admin@example.com',
      password: 'admin123'
    });
    console.log('✅ Successfully obtained fresh admin token');
    return response.token;
  } catch (error: any) {
    console.error('❌ Failed to get admin token:', error.response?.data || error.message);
    throw new Error('Failed to authenticate with admin credentials. Please check your backend configuration.');
  }
};

// Debug function for browser console
if (typeof window !== 'undefined') {
  (window as any).debugAuth = async () => {
    try {
      console.log('🔍 Debugging authentication...');
      const token = localStorage.getItem('authToken');
      console.log('Current token:', token ? 'Present' : 'Missing');

      if (!token) {
        console.log('🔄 Getting fresh admin token...');
        const freshToken = await getAdminToken();
        console.log('✅ Fresh token obtained:', freshToken.substring(0, 20) + '...');
        return 'Token obtained successfully!';
      } else {
        console.log('✅ Token already present');
        return 'Token already exists';
      }
    } catch (error: any) {
      console.error('❌ Auth debug failed:', error.message);
      return 'Auth debug failed: ' + error.message;
    }
  };

  (window as any).clearAuth = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    console.log('🧹 Auth data cleared');
    return 'Auth data cleared';
  };
}

// User Address API
export interface UserAddress {
  id: number;
  userId: number;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  landmark?: string | null;
  isDefault?: boolean;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const addressAPI = {
  getAddresses: async (): Promise<UserAddress[]> => {
    const response = await api.get('/users/addresses');
    return response.data as UserAddress[];
  },
  createAddress: async (data: Omit<UserAddress, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'isDefault' | 'isActive' | 'user'>): Promise<UserAddress> => {
    const response = await api.post('/users/addresses', data);
    return response.data as UserAddress;
  },
  deleteAddress: async (id: number): Promise<void> => {
    await api.delete(`/users/addresses/${id}`);
  },
  updateAddress: async (id: number, data: Partial<UserAddress>): Promise<UserAddress> => {
    // Only send allowed fields
    const { addressLine, city, state, pincode, phone } = data;
    const response = await api.patch(`/users/addresses/${id}`, { addressLine, city, state, pincode, phone });
    return response.data as UserAddress;
  },
};

export const ordersAPI = {
  downloadInvoice: async (orderId: number) => {
    const response = await api.get(`/orders/${orderId}/invoice`, {
      responseType: 'blob',
    });
    return response;
  },
};

export interface AboutUsPage {
  id: number;
  title: string;
  slug: string;
  content: string;
  type: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  excerpt: string;
  featuredImage: string;
  isActive: boolean;
  sortOrder: number;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const cmsAPI = {
  getAboutUs: async (): Promise<AboutUsPage> => {
    const response = await api.get('/cms/about-us');
    return response.data as AboutUsPage;
  },
};

export default api; 