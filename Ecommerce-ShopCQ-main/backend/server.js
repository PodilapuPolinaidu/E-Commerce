const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:8081',
  credentials: true
}));
app.use(express.json());

// Serve static files with CORS headers
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:8081');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static('uploads'));

// Mock database
let products = [
  {
    id: 1,
    productName: "Classic White T-Shirt",
    status: "active",
    stockQuantity: 100,
    price: "29.99",
    discountPrice: "24.99",
    description: "Comfortable cotton t-shirt perfect for everyday wear",
    createdAt: "2024-01-15T10:00:00Z",
    categoryId: 1,
    subCategoryId: 1,
    brand: "BasicWear",
    material: "Cotton",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: ["White", "Black", "Navy", "Gray"],
    rating: 4.5,
    images: [
      {
        id: 1,
        productId: 1,
        imagePath: "uploads/products/t1.jpg",
        altText: "White T-Shirt",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-01-15T10:00:00Z"
      }
    ]
  },
  {
    id: 2,
    productName: "Denim Jacket",
    status: "active",
    stockQuantity: 50,
    price: "89.99",
    discountPrice: "69.99",
    description: "Classic denim jacket for a timeless look",
    createdAt: "2024-01-10T10:00:00Z",
    categoryId: 1,
    subCategoryId: 2,
    brand: "DenimCo",
    material: "Denim",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Blue", "Black"],
    rating: 4.3,
    images: [
      {
        id: 2,
        productId: 2,
        imagePath: "uploads/products/denim.jpg",
        altText: "Denim Jacket",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-10T10:00:00Z",
        updatedAt: "2024-01-10T10:00:00Z"
      }
    ]
  },
  {
    id: 3,
    productName: "Summer Dress",
    status: "active",
    stockQuantity: 75,
    price: "59.99",
    discountPrice: null,
    description: "Light and breezy summer dress",
    createdAt: "2024-01-20T10:00:00Z",
    categoryId: 2,
    subCategoryId: 3,
    brand: "SummerStyle",
    material: "Cotton",
    sizes: ["XS", "S", "M", "L"],
    colors: ["Pink", "Blue", "Yellow"],
    rating: 4.7,
    images: [
      {
        id: 3,
        productId: 3,
        imagePath: "uploads/products/women.jpg",
        altText: "Summer Dress",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-20T10:00:00Z",
        updatedAt: "2024-01-20T10:00:00Z"
      }
    ]
  },
  {
    id: 4,
    productName: "Wool Sweater",
    status: "active",
    stockQuantity: 40,
    price: "79.99",
    discountPrice: "59.99",
    description: "Warm wool sweater for cold weather",
    createdAt: "2024-01-25T10:00:00Z",
    categoryId: 2,
    subCategoryId: 4,
    brand: "WarmWear",
    material: "Wool",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Gray", "Navy", "Black"],
    rating: 4.4,
    images: [
      {
        id: 4,
        productId: 4,
        imagePath: "uploads/products/sweater.jpeg",
        altText: "Wool Sweater",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-25T10:00:00Z",
        updatedAt: "2024-01-25T10:00:00Z"
      }
    ]
  },
  {
    id: 5,
    productName: "Kids T-Shirt",
    status: "active",
    stockQuantity: 60,
    price: "19.99",
    discountPrice: "14.99",
    description: "Comfortable t-shirt for kids",
    createdAt: "2024-02-01T10:00:00Z",
    categoryId: 3,
    subCategoryId: 5,
    brand: "KidsComfort",
    material: "Cotton",
    sizes: ["2T", "3T", "4T", "5T", "6", "7", "8"],
    colors: ["Blue", "Red", "Green", "Yellow"],
    rating: 4.6,
    images: [
      {
        id: 5,
        productId: 5,
        imagePath: "uploads/products/kids.jpg",
        altText: "Kids T-Shirt",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-02-01T10:00:00Z",
        updatedAt: "2024-02-01T10:00:00Z"
      }
    ]
  },
  {
    id: 6,
    productName: "Leather Wallet",
    status: "active",
    stockQuantity: 30,
    price: "39.99",
    discountPrice: "29.99",
    description: "Genuine leather wallet",
    createdAt: "2024-01-30T10:00:00Z",
    categoryId: 4,
    subCategoryId: 6,
    brand: "LeatherCraft",
    material: "Leather",
    sizes: ["Standard"],
    colors: ["Brown", "Black"],
    rating: 4.2,
    images: [
      {
        id: 6,
        productId: 6,
        imagePath: "uploads/products/wallet1.jpg",
        altText: "Leather Wallet",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-30T10:00:00Z",
        updatedAt: "2024-01-30T10:00:00Z"
      }
    ]
  },
  {
    id: 7,
    productName: "Formal Shirt",
    status: "active",
    stockQuantity: 45,
    price: "69.99",
    discountPrice: null,
    description: "Professional formal shirt for work",
    createdAt: "2024-01-12T10:00:00Z",
    categoryId: 1,
    subCategoryId: 1,
    brand: "ProfessionalWear",
    material: "Cotton",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["White", "Blue", "Pink"],
    rating: 4.3,
    images: [
      {
        id: 7,
        productId: 7,
        imagePath: "uploads/products/formal1.jpg",
        altText: "Formal Shirt",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-12T10:00:00Z",
        updatedAt: "2024-01-12T10:00:00Z"
      }
    ]
  },
  {
    id: 8,
    productName: "Polo Shirt",
    status: "active",
    stockQuantity: 55,
    price: "49.99",
    discountPrice: "39.99",
    description: "Classic polo shirt for casual wear",
    createdAt: "2024-01-18T10:00:00Z",
    categoryId: 1,
    subCategoryId: 1,
    brand: "CasualWear",
    material: "Cotton",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Navy", "Red", "Green", "Yellow"],
    rating: 4.1,
    images: [
      {
        id: 8,
        productId: 8,
        imagePath: "uploads/products/polo1.jpg",
        altText: "Polo Shirt",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-01-18T10:00:00Z",
        updatedAt: "2024-01-18T10:00:00Z"
      }
    ]
  },
  {
    id: 9,
    productName: "Silk Blouse",
    status: "active",
    stockQuantity: 25,
    price: "89.99",
    discountPrice: "69.99",
    description: "Elegant silk blouse for professional settings",
    createdAt: "2024-02-05T10:00:00Z",
    categoryId: 2,
    subCategoryId: 3,
    brand: "EleganceWear",
    material: "Silk",
    sizes: ["XS", "S", "M", "L"],
    colors: ["White", "Black", "Pink"],
    rating: 4.8,
    isFeatured: true,
    soldCount: 150,
    sortOrder: 1,
    sku: "SILK-BL-001",
    gender: "women",
    productType: "clothing",
    sleeveType: "full",
    fitType: "regular",
    pattern: "plain",
    fabricId: 1,
    sleeveTypeId: 1,
    fitTypeId: 1,
    patternId: 1,
    warrantyPeriod: 12,
    sizeDetails: "Standard sizing",
    accessoryColor: null,
    metaTitle: "Elegant Silk Blouse",
    metaDescription: "Professional silk blouse for elegant occasions",
    updatedAt: "2024-02-05T10:00:00Z",
    images: [
      {
        id: 9,
        productId: 9,
        imagePath: "uploads/products/formal2.jpg",
        altText: "Silk Blouse",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-02-05T10:00:00Z",
        updatedAt: "2024-02-05T10:00:00Z"
      }
    ]
  },
  {
    id: 10,
    productName: "Metal Watch",
    status: "active",
    stockQuantity: 15,
    price: "199.99",
    discountPrice: "159.99",
    description: "Premium metal watch with leather strap",
    createdAt: "2024-02-10T10:00:00Z",
    categoryId: 4,
    subCategoryId: 6,
    brand: "TimeCraft",
    material: "Metal",
    sizes: ["Standard"],
    colors: ["Silver", "Gold"],
    rating: 4.9,
    isFeatured: true,
    soldCount: 200,
    sortOrder: 2,
    sku: "WATCH-MET-001",
    gender: "unisex",
    productType: "accessory",
    accessoryType: "watch",
    warrantyPeriod: 24,
    sizeDetails: "One size fits all",
    accessoryColor: "Silver",
    metaTitle: "Premium Metal Watch",
    metaDescription: "Elegant metal watch for any occasion",
    updatedAt: "2024-02-10T10:00:00Z",
    images: [
      {
        id: 10,
        productId: 10,
        imagePath: "uploads/products/accessories.jpg",
        altText: "Metal Watch",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-02-10T10:00:00Z",
        updatedAt: "2024-02-10T10:00:00Z"
      }
    ]
  },
  {
    id: 11,
    productName: "Polyester Jacket",
    status: "active",
    stockQuantity: 35,
    price: "79.99",
    discountPrice: null,
    description: "Lightweight polyester jacket for outdoor activities",
    createdAt: "2024-02-15T10:00:00Z",
    categoryId: 1,
    subCategoryId: 2,
    brand: "OutdoorGear",
    material: "Polyester",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Black", "Gray", "Blue"],
    rating: 4.2,
    isFeatured: false,
    soldCount: 75,
    sortOrder: 3,
    sku: "POLY-JKT-001",
    gender: "men",
    productType: "clothing",
    sleeveType: "full",
    fitType: "regular",
    pattern: "plain",
    fabricId: 2,
    sleeveTypeId: 1,
    fitTypeId: 1,
    patternId: 1,
    warrantyPeriod: 6,
    sizeDetails: "Standard sizing",
    accessoryColor: null,
    metaTitle: "Lightweight Polyester Jacket",
    metaDescription: "Perfect for outdoor activities",
    updatedAt: "2024-02-15T10:00:00Z",
    images: [
      {
        id: 11,
        productId: 11,
        imagePath: "uploads/products/formal3.jpg",
        altText: "Polyester Jacket",
        sortOrder: 1,
        isActive: true,
        createdAt: "2024-02-15T10:00:00Z",
        updatedAt: "2024-02-15T10:00:00Z"
      }
    ]
  }
];

let categories = [
  {
    id: 1,
    name: "Men",
    isActive: true,
    subcategories: [
      { id: 1, name: "T-Shirts", isActive: true },
      { id: 2, name: "Jackets", isActive: true }
    ]
  },
  {
    id: 2,
    name: "Women",
    isActive: true,
    subcategories: [
      { id: 3, name: "Dresses", isActive: true },
      { id: 4, name: "Sweaters", isActive: true }
    ]
  },
  {
    id: 3,
    name: "Kids",
    isActive: true,
    subcategories: [
      { id: 5, name: "T-Shirts", isActive: true }
    ]
  },
  {
    id: 4,
    name: "Accessories",
    isActive: true,
    subcategories: [
      { id: 6, name: "Wallets", isActive: true }
    ]
  }
];

// Helper function to get product price
const getProductPrice = (product) => {
  return parseFloat(product.discountPrice || product.price);
};

// Helper function to check if product matches filters
const matchesFilters = (product, filters) => {
  // Basic ID filter
  if (filters.id && product.id !== parseInt(filters.id)) {
    return false;
  }

  // Category filter
  if (filters.categoryId && product.categoryId !== parseInt(filters.categoryId)) {
    return false;
  }

  // Subcategory filter
  if (filters.subCategoryId && product.subCategoryId !== parseInt(filters.subCategoryId)) {
    return false;
  }

  // Price range filter
  const price = getProductPrice(product);
  if (filters.minPrice && price < parseFloat(filters.minPrice)) {
    return false;
  }
  if (filters.maxPrice && price > parseFloat(filters.maxPrice)) {
    return false;
  }

  // Discount price filter
  if (filters.discountPrice && !product.discountPrice) {
    return false;
  }

  // Sold count filter
  if (filters.minSoldCount && (product.soldCount || 0) < parseInt(filters.minSoldCount)) {
    return false;
  }
  if (filters.maxSoldCount && (product.soldCount || 0) > parseInt(filters.maxSoldCount)) {
    return false;
  }

  // Product type filter
  if (filters.productType && product.productType !== filters.productType) {
    return false;
  }

  // Featured filter
  if (filters.isFeatured !== undefined) {
    const isFeatured = filters.isFeatured === 'true' || filters.isFeatured === true;
    if (product.isFeatured !== isFeatured) {
      return false;
    }
  }

  // Sort order filter
  if (filters.minSortOrder && (product.sortOrder || 0) < parseInt(filters.minSortOrder)) {
    return false;
  }
  if (filters.maxSortOrder && (product.sortOrder || 0) > parseInt(filters.maxSortOrder)) {
    return false;
  }

  // SKU filter
  if (filters.sku && product.sku !== filters.sku) {
    return false;
  }

  // Brand filter
  if (filters.brand && product.brand !== filters.brand) {
    return false;
  }

  // Stock quantity filter
  if (filters.minStockQuantity && product.stockQuantity < parseInt(filters.minStockQuantity)) {
    return false;
  }
  if (filters.maxStockQuantity && product.stockQuantity > parseInt(filters.maxStockQuantity)) {
    return false;
  }
  if (filters.inStock && product.stockQuantity <= 0) {
    return false;
  }

  // Status filter
  if (filters.status && product.status !== filters.status) {
    return false;
  }

  // Gender filter
  if (filters.gender && product.gender !== filters.gender) {
    return false;
  }

  // Accessory type filter
  if (filters.accessoryType && product.accessoryType !== filters.accessoryType) {
    return false;
  }

  // Material filter
  if (filters.material && product.material !== filters.material) {
    return false;
  }

  // Warranty period filter
  if (filters.minWarrantyPeriod && (product.warrantyPeriod || 0) < parseInt(filters.minWarrantyPeriod)) {
    return false;
  }
  if (filters.maxWarrantyPeriod && (product.warrantyPeriod || 0) > parseInt(filters.maxWarrantyPeriod)) {
    return false;
  }

  // Size details filter
  if (filters.sizeDetails && product.sizeDetails !== filters.sizeDetails) {
    return false;
  }

  // Accessory color filter
  if (filters.accessoryColor && product.accessoryColor !== filters.accessoryColor) {
    return false;
  }

  // Fabric ID filter
  if (filters.fabricId && product.fabricId !== parseInt(filters.fabricId)) {
    return false;
  }

  // Size filter (array)
  if (filters.sizes && filters.sizes.length > 0) {
    const productSizes = product.sizes || [];
    if (!filters.sizes.some(size => productSizes.includes(size))) {
      return false;
    }
  }

  // Color filter (array)
  if (filters.colors && filters.colors.length > 0) {
    const productColors = product.colors || [];
    if (!filters.colors.some(color => productColors.includes(color))) {
      return false;
    }
  }

  // Size IDs filter (array)
  if (filters.sizeIds && filters.sizeIds.length > 0) {
    const productSizeIds = product.sizeIds || [];
    const filterSizeIds = filters.sizeIds.map(id => parseInt(id));
    if (!filterSizeIds.some(id => productSizeIds.includes(id))) {
      return false;
    }
  }

  // Color IDs filter (array)
  if (filters.colorIds && filters.colorIds.length > 0) {
    const productColorIds = product.colorIds || [];
    const filterColorIds = filters.colorIds.map(id => parseInt(id));
    if (!filterColorIds.some(id => productColorIds.includes(id))) {
      return false;
    }
  }

  // Sleeve type ID filter
  if (filters.sleeveTypeId && product.sleeveTypeId !== parseInt(filters.sleeveTypeId)) {
    return false;
  }

  // Fit type ID filter
  if (filters.fitTypeId && product.fitTypeId !== parseInt(filters.fitTypeId)) {
    return false;
  }

  // Pattern ID filter
  if (filters.patternId && product.patternId !== parseInt(filters.patternId)) {
    return false;
  }

  // Date range filters
  if (filters.createdAfter) {
    const createdAfter = new Date(filters.createdAfter);
    const productCreated = new Date(product.createdAt);
    if (productCreated < createdAfter) {
      return false;
    }
  }

  if (filters.createdBefore) {
    const createdBefore = new Date(filters.createdBefore);
    const productCreated = new Date(product.createdAt);
    if (productCreated > createdBefore) {
      return false;
    }
  }

  if (filters.updatedAfter) {
    const updatedAfter = new Date(filters.updatedAfter);
    const productUpdated = new Date(product.updatedAt);
    if (productUpdated < updatedAfter) {
      return false;
    }
  }

  if (filters.updatedBefore) {
    const updatedBefore = new Date(filters.updatedBefore);
    const productUpdated = new Date(product.updatedAt);
    if (productUpdated > updatedBefore) {
      return false;
    }
  }

  // Search filter (searches in multiple fields)
  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    const searchableFields = [
      product.productName,
      product.description,
      product.brand,
      product.sku,
      product.metaTitle,
      product.metaDescription
    ].filter(Boolean);
    
    const matches = searchableFields.some(field => 
      field.toLowerCase().includes(searchTerm)
    );
    
    if (!matches) {
      return false;
    }
  }

  // Description filter
  if (filters.description && !product.description.toLowerCase().includes(filters.description.toLowerCase())) {
    return false;
  }

  // Meta title filter
  if (filters.metaTitle && product.metaTitle !== filters.metaTitle) {
    return false;
  }

  // Meta description filter
  if (filters.metaDescription && product.metaDescription !== filters.metaDescription) {
    return false;
  }

  return true;
};

// Helper function to sort products
const sortProducts = (products, sortBy) => {
  const sorted = [...products];
  
  switch (sortBy) {
    case 'price-low':
      return sorted.sort((a, b) => getProductPrice(a) - getProductPrice(b));
    case 'price-high':
      return sorted.sort((a, b) => getProductPrice(b) - getProductPrice(a));
    case 'rating':
      return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'sold-count':
      return sorted.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
    case 'stock':
      return sorted.sort((a, b) => b.stockQuantity - a.stockQuantity);
    case 'featured':
      // Featured: prioritize products with discounts, then by stock quantity
      return sorted.sort((a, b) => {
        const aHasDiscount = !!a.discountPrice;
        const bHasDiscount = !!b.discountPrice;
        if (aHasDiscount && !bHasDiscount) return -1;
        if (!aHasDiscount && bHasDiscount) return 1;
        return b.stockQuantity - a.stockQuantity;
      });
    default:
      return sorted;
  }
};

// Routes

// Get all products with filtering
app.get('/api/products', (req, res) => {
  try {
    const {
      // Basic filters
      id,
      categoryId,
      subCategoryId,
      minPrice,
      maxPrice,
      discountPrice,
      minSoldCount,
      maxSoldCount,
      productType,
      isFeatured,
      minSortOrder,
      maxSortOrder,
      sku,
      brand,
      minStockQuantity,
      maxStockQuantity,
      inStock,
      status,
      gender,
      accessoryType,
      material,
      minWarrantyPeriod,
      maxWarrantyPeriod,
      sizeDetails,
      accessoryColor,
      fabricId,
      sleeveTypeId,
      fitTypeId,
      patternId,
      
      // Array filters
      sizes,
      colors,
      sizeIds,
      colorIds,
      
      // Date filters
      createdAfter,
      createdBefore,
      updatedAfter,
      updatedBefore,
      
      // Text filters
      search,
      description,
      metaTitle,
      metaDescription,
      
      // Legacy filters (for backward compatibility)
      brands,
      materials,
      
      // Sorting and pagination
      sortBy = 'featured',
      page = 1,
      limit = 20
    } = req.query;

    // Parse array parameters
    const filters = {
      // Basic filters
      id,
      categoryId,
      subCategoryId,
      minPrice,
      maxPrice,
      discountPrice,
      minSoldCount,
      maxSoldCount,
      productType,
      isFeatured,
      minSortOrder,
      maxSortOrder,
      sku,
      brand,
      minStockQuantity,
      maxStockQuantity,
      inStock: inStock === 'true',
      status,
      gender,
      accessoryType,
      material,
      minWarrantyPeriod,
      maxWarrantyPeriod,
      sizeDetails,
      accessoryColor,
      fabricId,
      sleeveTypeId,
      fitTypeId,
      patternId,
      
      // Array filters
      sizes: sizes ? sizes.split(',') : [],
      colors: colors ? colors.split(',') : [],
      sizeIds: sizeIds ? sizeIds.split(',') : [],
      colorIds: colorIds ? colorIds.split(',') : [],
      
      // Date filters
      createdAfter,
      createdBefore,
      updatedAfter,
      updatedBefore,
      
      // Text filters
      search,
      description,
      metaTitle,
      metaDescription,
      
      // Legacy filters (for backward compatibility)
      brands: brands ? brands.split(',') : [],
      materials: materials ? materials.split(',') : []
    };

    // Filter products
    let filteredProducts = products.filter(product => 
      product.status === 'active' && matchesFilters(product, filters)
    );

    // Sort products
    filteredProducts = sortProducts(filteredProducts, sortBy);

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

    // Get unique values for filter options
    const allActiveProducts = products.filter(p => p.status === 'active');
    const filterOptions = {
      sizes: [...new Set(allActiveProducts.flatMap(p => p.sizes || []))].sort(),
      colors: [...new Set(allActiveProducts.flatMap(p => p.colors || []))].sort(),
      brands: [...new Set(allActiveProducts.map(p => p.brand).filter(Boolean))].sort(),
      materials: [...new Set(allActiveProducts.map(p => p.material).filter(Boolean))].sort(),
      priceRange: {
        min: Math.min(...allActiveProducts.map(p => getProductPrice(p))),
        max: Math.max(...allActiveProducts.map(p => getProductPrice(p)))
      }
    };

    res.json({
      products: paginatedProducts,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(filteredProducts.length / limitNum),
        totalItems: filteredProducts.length,
        itemsPerPage: limitNum
      },
      filterOptions,
      appliedFilters: filters
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    const product = products.find(p => p.id === productId && p.status === 'active');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get categories
app.get('/api/categories', (req, res) => {
  try {
    res.json({
      data: categories.filter(cat => cat.isActive)
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get subcategories
app.get('/api/subcategories', (req, res) => {
  try {
    const { categoryId } = req.query;
    let subcategories = [];
    
    if (categoryId) {
      const category = categories.find(cat => cat.id === parseInt(categoryId));
      subcategories = category ? category.subcategories || [] : [];
    } else {
      subcategories = categories.flatMap(cat => cat.subcategories || []);
    }
    
    res.json({
      data: subcategories.filter(sub => sub.isActive)
    });
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get filter options
app.get('/api/filters', (req, res) => {
  try {
    const { categoryId, subCategoryId } = req.query;
    let allActiveProducts = products.filter(p => p.status === 'active');
    
    // Filter by category if provided
    if (categoryId) {
      allActiveProducts = allActiveProducts.filter(p => p.categoryId === parseInt(categoryId));
    }
    
    // Filter by subcategory if provided
    if (subCategoryId) {
      allActiveProducts = allActiveProducts.filter(p => p.subCategoryId === parseInt(subCategoryId));
    }
    
    // Get category and subcategory-specific filter options
    const getCategorySpecificFilters = (categoryId, subCategoryId = null) => {
      let categoryProducts = products.filter(p => p.status === 'active' && p.categoryId === parseInt(categoryId));
      
      // Filter by subcategory if provided
      if (subCategoryId) {
        categoryProducts = categoryProducts.filter(p => p.subCategoryId === parseInt(subCategoryId));
      }
      
      if (categoryId === 4) { // Accessories category
        const baseFilters = {
          sizes: [...new Set(categoryProducts.flatMap(p => p.sizes || []))].sort(),
          colors: [...new Set(categoryProducts.flatMap(p => p.colors || []))].sort(),
          brands: [...new Set(categoryProducts.map(p => p.brand).filter(Boolean))].sort(),
          materials: [...new Set(categoryProducts.map(p => p.material).filter(Boolean))].sort(),
          accessoryTypes: [...new Set(categoryProducts.map(p => p.accessoryType).filter(Boolean))].sort(),
          genders: [...new Set(categoryProducts.map(p => p.gender).filter(Boolean))].sort(),
          productTypes: ['accessory'],
          // Accessory-specific materials
          accessoryMaterials: ['Leather', 'Metal', 'Plastic', 'Fabric', 'Glass'],
          // Accessory-specific brands
          accessoryBrands: ['LeatherCraft', 'TimeCraft', 'AccessoryPro', 'LuxuryBrands']
        };
        
        // Subcategory-specific filters for accessories
        if (subCategoryId === 6) { // Wallets
          return {
            ...baseFilters,
            accessoryTypes: ['wallet'],
            materials: ['Leather', 'Fabric'],
            brands: ['LeatherCraft', 'AccessoryPro'],
            sizes: ['Standard']
          };
        }
        
        return baseFilters;
      } else { // Clothing categories (Men, Women, Kids)
        const baseFilters = {
          sizes: [...new Set(categoryProducts.flatMap(p => p.sizes || []))].sort(),
          colors: [...new Set(categoryProducts.flatMap(p => p.colors || []))].sort(),
          brands: [...new Set(categoryProducts.map(p => p.brand).filter(Boolean))].sort(),
          materials: [...new Set(categoryProducts.map(p => p.material).filter(Boolean))].sort(),
          sleeveTypes: [...new Set(categoryProducts.map(p => p.sleeveType).filter(Boolean))].sort(),
          fitTypes: [...new Set(categoryProducts.map(p => p.fitType).filter(Boolean))].sort(),
          patterns: [...new Set(categoryProducts.map(p => p.pattern).filter(Boolean))].sort(),
          genders: [...new Set(categoryProducts.map(p => p.gender).filter(Boolean))].sort(),
          productTypes: ['clothing'],
          // Clothing-specific materials
          clothingMaterials: ['Cotton', 'Denim', 'Wool', 'Silk', 'Polyester', 'Linen'],
          // Clothing-specific brands based on category
          clothingBrands: categoryId === 1 ? ['BasicWear', 'DenimCo', 'CasualWear', 'ProfessionalWear', 'OutdoorGear'] :
                         categoryId === 2 ? ['SummerStyle', 'WarmWear', 'EleganceWear', 'FashionForward'] :
                         ['KidsComfort', 'KidsStyle', 'PlayWear']
        };
        
        // Subcategory-specific filters for clothing
        if (subCategoryId === 1) { // T-Shirts
          return {
            ...baseFilters,
            sleeveTypes: ['full', 'half', 'sleeveless'],
            fitTypes: ['regular', 'slim', 'oversized'],
            patterns: ['plain', 'printed', 'striped'],
            materials: ['Cotton', 'Polyester'],
            brands: categoryId === 1 ? ['BasicWear', 'CasualWear'] :
                   categoryId === 2 ? ['SummerStyle', 'FashionForward'] :
                   ['KidsComfort', 'PlayWear']
          };
        } else if (subCategoryId === 2) { // Jackets
          return {
            ...baseFilters,
            sleeveTypes: ['full'],
            fitTypes: ['regular', 'oversized'],
            patterns: ['plain', 'printed'],
            materials: ['Denim', 'Polyester', 'Wool'],
            brands: categoryId === 1 ? ['DenimCo', 'OutdoorGear'] :
                   categoryId === 2 ? ['WarmWear', 'EleganceWear'] :
                   ['KidsComfort', 'KidsStyle']
          };
        } else if (subCategoryId === 3) { // Dresses
          return {
            ...baseFilters,
            sleeveTypes: ['full', 'half', 'sleeveless'],
            fitTypes: ['regular', 'slim'],
            patterns: ['plain', 'printed', 'striped', 'floral'],
            materials: ['Cotton', 'Silk', 'Polyester'],
            brands: ['SummerStyle', 'EleganceWear', 'FashionForward']
          };
        } else if (subCategoryId === 4) { // Sweaters
          return {
            ...baseFilters,
            sleeveTypes: ['full'],
            fitTypes: ['regular', 'oversized'],
            patterns: ['plain', 'knitted'],
            materials: ['Wool', 'Cotton', 'Polyester'],
            brands: ['WarmWear', 'EleganceWear']
          };
        } else if (subCategoryId === 5) { // Kids T-Shirts
          return {
            ...baseFilters,
            sleeveTypes: ['full', 'half'],
            fitTypes: ['regular'],
            patterns: ['plain', 'printed', 'cartoon'],
            materials: ['Cotton', 'Polyester'],
            brands: ['KidsComfort', 'PlayWear'],
            sizes: ['2T', '3T', '4T', '5T', '6', '7', '8']
          };
        }
        
        return baseFilters;
      }
    };
    
    const filterOptions = {
      // Basic filter options
      sizes: [...new Set(allActiveProducts.flatMap(p => p.sizes || []))].sort(),
      colors: [...new Set(allActiveProducts.flatMap(p => p.colors || []))].sort(),
      brands: [...new Set(allActiveProducts.map(p => p.brand).filter(Boolean))].sort(),
      materials: [...new Set(allActiveProducts.map(p => p.material).filter(Boolean))].sort(),
      productTypes: [...new Set(allActiveProducts.map(p => p.productType).filter(Boolean))].sort(),
      genders: [...new Set(allActiveProducts.map(p => p.gender).filter(Boolean))].sort(),
      accessoryTypes: [...new Set(allActiveProducts.map(p => p.accessoryType).filter(Boolean))].sort(),
      statuses: [...new Set(allActiveProducts.map(p => p.status).filter(Boolean))].sort(),
      sleeveTypes: [...new Set(allActiveProducts.map(p => p.sleeveType).filter(Boolean))].sort(),
      fitTypes: [...new Set(allActiveProducts.map(p => p.fitType).filter(Boolean))].sort(),
      patterns: [...new Set(allActiveProducts.map(p => p.pattern).filter(Boolean))].sort(),
      
      // Category-specific filters
      categorySpecific: categoryId ? getCategorySpecificFilters(categoryId, subCategoryId) : null,
      
      // Numeric ranges
      priceRange: {
        min: Math.min(...allActiveProducts.map(p => getProductPrice(p))),
        max: Math.max(...allActiveProducts.map(p => getProductPrice(p)))
      },
      soldCountRange: {
        min: Math.min(...allActiveProducts.map(p => p.soldCount || 0)),
        max: Math.max(...allActiveProducts.map(p => p.soldCount || 0))
      },
      stockQuantityRange: {
        min: Math.min(...allActiveProducts.map(p => p.stockQuantity)),
        max: Math.max(...allActiveProducts.map(p => p.stockQuantity))
      },
      warrantyPeriodRange: {
        min: Math.min(...allActiveProducts.map(p => p.warrantyPeriod || 0)),
        max: Math.max(...allActiveProducts.map(p => p.warrantyPeriod || 0))
      },
      sortOrderRange: {
        min: Math.min(...allActiveProducts.map(p => p.sortOrder || 0)),
        max: Math.max(...allActiveProducts.map(p => p.sortOrder || 0))
      },
      
      // Date ranges
      createdAtRange: {
        min: Math.min(...allActiveProducts.map(p => new Date(p.createdAt))),
        max: Math.max(...allActiveProducts.map(p => new Date(p.createdAt)))
      },
      updatedAtRange: {
        min: Math.min(...allActiveProducts.map(p => new Date(p.updatedAt))),
        max: Math.max(...allActiveProducts.map(p => new Date(p.updatedAt)))
      },
      
      // Boolean options
      hasDiscount: allActiveProducts.some(p => p.discountPrice),
      isFeatured: allActiveProducts.some(p => p.isFeatured),
      inStock: allActiveProducts.some(p => p.stockQuantity > 0)
    };
    
    res.json(filterOptions);
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search products
app.get('/api/products/search', (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    if (!q) {
      return res.json({ products: [] });
    }
    
    const searchTerm = q.toLowerCase();
    const searchResults = products
      .filter(product => 
        product.status === 'active' && 
        (product.productName.toLowerCase().includes(searchTerm) ||
         product.description.toLowerCase().includes(searchTerm) ||
         (product.brand && product.brand.toLowerCase().includes(searchTerm)))
      )
      .slice(0, parseInt(limit));
    
    res.json({ products: searchResults });
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get trending products
app.get('/api/products/trending', (req, res) => {
  try {
    const trendingProducts = products
      .filter(product => product.status === 'active')
      .sort((a, b) => {
        // Prioritize products with discounts, then by stock quantity
        const aHasDiscount = !!a.discountPrice;
        const bHasDiscount = !!b.discountPrice;
        if (aHasDiscount && !bHasDiscount) return -1;
        if (!aHasDiscount && bHasDiscount) return 1;
        return b.stockQuantity - a.stockQuantity;
      })
      .slice(0, 4);
    
    res.json({ products: trendingProducts });
  } catch (error) {
    console.error('Error fetching trending products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get new arrivals
app.get('/api/products/new-arrivals', (req, res) => {
  try {
    const newArrivals = products
      .filter(product => product.status === 'active')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);
    
    res.json({ products: newArrivals });
  } catch (error) {
    console.error('Error fetching new arrivals:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mock cart endpoints
app.get('/api/cart', (req, res) => {
  res.json([]);
});

app.post('/api/cart', (req, res) => {
  res.json({ message: 'Item added to cart' });
});

app.put('/api/cart/:id', (req, res) => {
  res.json({ message: 'Cart updated' });
});

app.delete('/api/cart/:id', (req, res) => {
  res.json({ message: 'Item removed from cart' });
});

// Wishlist data storage (in-memory for now, would be database in production)
let wishlists = new Map(); // userId -> wishlist items

// Wishlist endpoints
app.get('/api/wishlist', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const userWishlist = wishlists.get(userId) || [];
    res.json(userWishlist);
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

app.post('/api/wishlist', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }
    
    // Get user's current wishlist
    const userWishlist = wishlists.get(userId) || [];
    
    // Check if product is already in wishlist
    const existingItem = userWishlist.find(item => item.productId === parseInt(productId));
    if (existingItem) {
      return res.status(400).json({ error: 'Product already in wishlist' });
    }
    
    // Find the product to get its details
    const product = products.find(p => p.id === parseInt(productId));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Add to wishlist
    const wishlistItem = {
      id: Date.now(), // Simple ID generation
      productId: parseInt(productId),
      userId: userId,
      product: product,
      createdAt: new Date().toISOString()
    };
    
    userWishlist.push(wishlistItem);
    wishlists.set(userId, userWishlist);
    
    res.status(201).json(wishlistItem);
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
});

app.delete('/api/wishlist/items/:itemId', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const itemId = parseInt(req.params.itemId);
    
    const userWishlist = wishlists.get(userId) || [];
    const itemIndex = userWishlist.findIndex(item => item.id === itemId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Wishlist item not found' });
    }
    
    // Remove the item
    userWishlist.splice(itemIndex, 1);
    wishlists.set(userId, userWishlist);
    
    res.json({ message: 'Item removed from wishlist' });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({ error: 'Failed to remove from wishlist' });
  }
});

app.delete('/api/wishlist', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    wishlists.set(userId, []);
    res.json({ message: 'Wishlist cleared' });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({ error: 'Failed to clear wishlist' });
  }
});

// Backend Data Management - Colors
app.get('/api/backend-data/colors', (req, res) => {
  try {
    const activeColors = colors.filter(color => color.isActive);
    res.json(activeColors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch colors' });
  }
});

app.get('/api/backend-data/colors/:id', (req, res) => {
  try {
    const color = colors.find(c => c.id === parseInt(req.params.id));
    if (!color) {
      return res.status(404).json({ error: 'Color not found' });
    }
    res.json(color);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch color' });
  }
});

app.post('/api/backend-data/colors', (req, res) => {
  try {
    const { name, hexCode, isActive = true } = req.body;
    const newColor = {
      id: colors.length + 1,
      name,
      hexCode,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    colors.push(newColor);
    res.status(201).json(newColor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create color' });
  }
});

app.post('/api/backend-data/colors/bulk', (req, res) => {
  try {
    const newColors = req.body.map((color, index) => ({
      id: colors.length + index + 1,
      name: color.name,
      hexCode: color.hexCode,
      isActive: color.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    colors.push(...newColors);
    res.status(201).json(newColors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create colors' });
  }
});

app.patch('/api/backend-data/colors/:id', (req, res) => {
  try {
    const colorIndex = colors.findIndex(c => c.id === parseInt(req.params.id));
    if (colorIndex === -1) {
      return res.status(404).json({ error: 'Color not found' });
    }
    colors[colorIndex] = { ...colors[colorIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(colors[colorIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update color' });
  }
});

app.delete('/api/backend-data/colors/:id', (req, res) => {
  try {
    const colorIndex = colors.findIndex(c => c.id === parseInt(req.params.id));
    if (colorIndex === -1) {
      return res.status(404).json({ error: 'Color not found' });
    }
    colors.splice(colorIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete color' });
  }
});

// Backend Data Management - Fabrics
app.get('/api/backend-data/fabrics', (req, res) => {
  try {
    const activeFabrics = fabrics.filter(fabric => fabric.isActive);
    res.json(activeFabrics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fabrics' });
  }
});

app.get('/api/backend-data/fabrics/:id', (req, res) => {
  try {
    const fabric = fabrics.find(f => f.id === parseInt(req.params.id));
    if (!fabric) {
      return res.status(404).json({ error: 'Fabric not found' });
    }
    res.json(fabric);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fabric' });
  }
});

app.post('/api/backend-data/fabrics', (req, res) => {
  try {
    const { name, description, isActive = true } = req.body;
    const newFabric = {
      id: fabrics.length + 1,
      name,
      description,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    fabrics.push(newFabric);
    res.status(201).json(newFabric);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create fabric' });
  }
});

app.patch('/api/backend-data/fabrics/:id', (req, res) => {
  try {
    const fabricIndex = fabrics.findIndex(f => f.id === parseInt(req.params.id));
    if (fabricIndex === -1) {
      return res.status(404).json({ error: 'Fabric not found' });
    }
    fabrics[fabricIndex] = { ...fabrics[fabricIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(fabrics[fabricIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update fabric' });
  }
});

app.delete('/api/backend-data/fabrics/:id', (req, res) => {
  try {
    const fabricIndex = fabrics.findIndex(f => f.id === parseInt(req.params.id));
    if (fabricIndex === -1) {
      return res.status(404).json({ error: 'Fabric not found' });
    }
    fabrics.splice(fabricIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete fabric' });
  }
});

// Backend Data Management - Accessory Types
app.get('/api/backend-data/accessory-types', (req, res) => {
  try {
    const activeAccessoryTypes = accessoryTypes.filter(type => type.isActive);
    res.json(activeAccessoryTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch accessory types' });
  }
});

app.get('/api/backend-data/accessory-types/:id', (req, res) => {
  try {
    const accessoryType = accessoryTypes.find(t => t.id === parseInt(req.params.id));
    if (!accessoryType) {
      return res.status(404).json({ error: 'Accessory type not found' });
    }
    res.json(accessoryType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch accessory type' });
  }
});

app.post('/api/backend-data/accessory-types', (req, res) => {
  try {
    const { name, description, isActive = true } = req.body;
    const newAccessoryType = {
      id: accessoryTypes.length + 1,
      name,
      description,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    accessoryTypes.push(newAccessoryType);
    res.status(201).json(newAccessoryType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create accessory type' });
  }
});

app.patch('/api/backend-data/accessory-types/:id', (req, res) => {
  try {
    const accessoryTypeIndex = accessoryTypes.findIndex(t => t.id === parseInt(req.params.id));
    if (accessoryTypeIndex === -1) {
      return res.status(404).json({ error: 'Accessory type not found' });
    }
    accessoryTypes[accessoryTypeIndex] = { ...accessoryTypes[accessoryTypeIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(accessoryTypes[accessoryTypeIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update accessory type' });
  }
});

app.delete('/api/backend-data/accessory-types/:id', (req, res) => {
  try {
    const accessoryTypeIndex = accessoryTypes.findIndex(t => t.id === parseInt(req.params.id));
    if (accessoryTypeIndex === -1) {
      return res.status(404).json({ error: 'Accessory type not found' });
    }
    accessoryTypes.splice(accessoryTypeIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete accessory type' });
  }
});

// Backend Data Management - Sizes
app.get('/api/backend-data/sizes', (req, res) => {
  try {
    const activeSizes = sizes.filter(size => size.isActive);
    res.json(activeSizes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sizes' });
  }
});

app.get('/api/backend-data/sizes/:id', (req, res) => {
  try {
    const size = sizes.find(s => s.id === parseInt(req.params.id));
    if (!size) {
      return res.status(404).json({ error: 'Size not found' });
    }
    res.json(size);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch size' });
  }
});

app.post('/api/backend-data/sizes', (req, res) => {
  try {
    const { name, category, isActive = true } = req.body;
    const newSize = {
      id: sizes.length + 1,
      name,
      category,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    sizes.push(newSize);
    res.status(201).json(newSize);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create size' });
  }
});

app.patch('/api/backend-data/sizes/:id', (req, res) => {
  try {
    const sizeIndex = sizes.findIndex(s => s.id === parseInt(req.params.id));
    if (sizeIndex === -1) {
      return res.status(404).json({ error: 'Size not found' });
    }
    sizes[sizeIndex] = { ...sizes[sizeIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(sizes[sizeIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update size' });
  }
});

app.delete('/api/backend-data/sizes/:id', (req, res) => {
  try {
    const sizeIndex = sizes.findIndex(s => s.id === parseInt(req.params.id));
    if (sizeIndex === -1) {
      return res.status(404).json({ error: 'Size not found' });
    }
    sizes.splice(sizeIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete size' });
  }
});

// Backend Data Management - Fit Types
app.get('/api/backend-data/fit-types', (req, res) => {
  try {
    const activeFitTypes = fitTypes.filter(fit => fit.isActive);
    res.json(activeFitTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fit types' });
  }
});

app.get('/api/backend-data/fit-types/:id', (req, res) => {
  try {
    const fitType = fitTypes.find(f => f.id === parseInt(req.params.id));
    if (!fitType) {
      return res.status(404).json({ error: 'Fit type not found' });
    }
    res.json(fitType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fit type' });
  }
});

app.post('/api/backend-data/fit-types', (req, res) => {
  try {
    const { name, description, isActive = true } = req.body;
    const newFitType = {
      id: fitTypes.length + 1,
      name,
      description,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    fitTypes.push(newFitType);
    res.status(201).json(newFitType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create fit type' });
  }
});

app.post('/api/backend-data/fit-types/bulk', (req, res) => {
  try {
    const newFitTypes = req.body.map((fitType, index) => ({
      id: fitTypes.length + index + 1,
      name: fitType.name,
      description: fitType.description,
      isActive: fitType.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    fitTypes.push(...newFitTypes);
    res.status(201).json(newFitTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create fit types' });
  }
});

app.patch('/api/backend-data/fit-types/:id', (req, res) => {
  try {
    const fitTypeIndex = fitTypes.findIndex(f => f.id === parseInt(req.params.id));
    if (fitTypeIndex === -1) {
      return res.status(404).json({ error: 'Fit type not found' });
    }
    fitTypes[fitTypeIndex] = { ...fitTypes[fitTypeIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(fitTypes[fitTypeIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update fit type' });
  }
});

app.delete('/api/backend-data/fit-types/:id', (req, res) => {
  try {
    const fitTypeIndex = fitTypes.findIndex(f => f.id === parseInt(req.params.id));
    if (fitTypeIndex === -1) {
      return res.status(404).json({ error: 'Fit type not found' });
    }
    fitTypes.splice(fitTypeIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete fit type' });
  }
});

// Backend Data Management - Sleeve Types
app.get('/api/backend-data/sleeve-types', (req, res) => {
  try {
    const activeSleeveTypes = sleeveTypes.filter(sleeve => sleeve.isActive);
    res.json(activeSleeveTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sleeve types' });
  }
});

app.get('/api/backend-data/sleeve-types/:id', (req, res) => {
  try {
    const sleeveType = sleeveTypes.find(s => s.id === parseInt(req.params.id));
    if (!sleeveType) {
      return res.status(404).json({ error: 'Sleeve type not found' });
    }
    res.json(sleeveType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sleeve type' });
  }
});

app.post('/api/backend-data/sleeve-types', (req, res) => {
  try {
    const { name, description, isActive = true } = req.body;
    const newSleeveType = {
      id: sleeveTypes.length + 1,
      name,
      description,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    sleeveTypes.push(newSleeveType);
    res.status(201).json(newSleeveType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create sleeve type' });
  }
});

app.post('/api/backend-data/sleeve-types/bulk', (req, res) => {
  try {
    const newSleeveTypes = req.body.map((sleeveType, index) => ({
      id: sleeveTypes.length + index + 1,
      name: sleeveType.name,
      description: sleeveType.description,
      isActive: sleeveType.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    sleeveTypes.push(...newSleeveTypes);
    res.status(201).json(newSleeveTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create sleeve types' });
  }
});

app.patch('/api/backend-data/sleeve-types/:id', (req, res) => {
  try {
    const sleeveTypeIndex = sleeveTypes.findIndex(s => s.id === parseInt(req.params.id));
    if (sleeveTypeIndex === -1) {
      return res.status(404).json({ error: 'Sleeve type not found' });
    }
    sleeveTypes[sleeveTypeIndex] = { ...sleeveTypes[sleeveTypeIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(sleeveTypes[sleeveTypeIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update sleeve type' });
  }
});

app.delete('/api/backend-data/sleeve-types/:id', (req, res) => {
  try {
    const sleeveTypeIndex = sleeveTypes.findIndex(s => s.id === parseInt(req.params.id));
    if (sleeveTypeIndex === -1) {
      return res.status(404).json({ error: 'Sleeve type not found' });
    }
    sleeveTypes.splice(sleeveTypeIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete sleeve type' });
  }
});

// Backend Data Management - Patterns
app.get('/api/backend-data/patterns', (req, res) => {
  try {
    const activePatterns = patterns.filter(pattern => pattern.isActive);
    res.json(activePatterns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patterns' });
  }
});

app.get('/api/backend-data/patterns/:id', (req, res) => {
  try {
    const pattern = patterns.find(p => p.id === parseInt(req.params.id));
    if (!pattern) {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pattern' });
  }
});

app.post('/api/backend-data/patterns', (req, res) => {
  try {
    const { name, description, isActive = true } = req.body;
    const newPattern = {
      id: patterns.length + 1,
      name,
      description,
      isActive,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    patterns.push(newPattern);
    res.status(201).json(newPattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create pattern' });
  }
});

app.post('/api/backend-data/patterns/bulk', (req, res) => {
  try {
    const newPatterns = req.body.map((pattern, index) => ({
      id: patterns.length + index + 1,
      name: pattern.name,
      description: pattern.description,
      isActive: pattern.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    patterns.push(...newPatterns);
    res.status(201).json(newPatterns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create patterns' });
  }
});

app.patch('/api/backend-data/patterns/:id', (req, res) => {
  try {
    const patternIndex = patterns.findIndex(p => p.id === parseInt(req.params.id));
    if (patternIndex === -1) {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    patterns[patternIndex] = { ...patterns[patternIndex], ...req.body, updatedAt: new Date().toISOString() };
    res.json(patterns[patternIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update pattern' });
  }
});

app.delete('/api/backend-data/patterns/:id', (req, res) => {
  try {
    const patternIndex = patterns.findIndex(p => p.id === parseInt(req.params.id));
    if (patternIndex === -1) {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    patterns.splice(patternIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete pattern' });
  }
});

// Get all backend data
app.get('/api/backend-data/all', (req, res) => {
  try {
    res.json({
      colors: colors.filter(color => color.isActive),
      fabrics: fabrics.filter(fabric => fabric.isActive),
      accessoryTypes: accessoryTypes.filter(type => type.isActive),
      sizes: sizes.filter(size => size.isActive),
      fitTypes: fitTypes.filter(fit => fit.isActive),
      sleeveTypes: sleeveTypes.filter(sleeve => sleeve.isActive),
      patterns: patterns.filter(pattern => pattern.isActive)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch backend data' });
  }
});

// Mock auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'test@example.com' && password === 'password') {
    res.json({
      token: 'mock-jwt-token',
      user: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        phone: '1234567890',
        role: 'user'
      }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  
  res.json({
    token: 'mock-jwt-token',
    user: {
      id: 1,
      name,
      email,
      phone,
      role: 'user'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📦 Products API: http://localhost:${PORT}/api/products`);
  console.log(`🏷️  Categories API: http://localhost:${PORT}/api/categories`);
  console.log(`🔍 Search API: http://localhost:${PORT}/api/products/search`);
  console.log(`🔥 Trending API: http://localhost:${PORT}/api/products/trending`);
  console.log(`🆕 New Arrivals API: http://localhost:${PORT}/api/products/new-arrivals`);
}); 