# Clothing Store Backend API

A comprehensive backend API for the clothing store frontend with advanced product filtering capabilities.

## Features

- **Product Filtering**: Advanced filtering by category, subcategory, price range, size, color, brand, material
- **Search**: Full-text search across product names, descriptions, and brands
- **Sorting**: Multiple sorting options (price, rating, newest, featured)
- **Pagination**: Built-in pagination support
- **Trending Products**: Smart algorithm to identify trending items
- **New Arrivals**: Latest products based on creation date
- **CORS Support**: Configured for frontend integration

## API Endpoints

### Products

#### Get All Products with Filtering
```
GET /api/products
```

**Query Parameters:**
- `categoryId` - Filter by category ID
- `subCategoryId` - Filter by subcategory ID
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter
- `inStock` - Filter for in-stock items only (true/false)
- `sizes` - Comma-separated list of sizes
- `colors` - Comma-separated list of colors
- `brands` - Comma-separated list of brands
- `materials` - Comma-separated list of materials
- `search` - Search term for product name/description/brand
- `sortBy` - Sorting option (featured, price-low, price-high, rating, newest)
- `page` - Page number for pagination
- `limit` - Items per page

**Response:**
```json
{
  "products": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 100,
    "itemsPerPage": 20
  },
  "filterOptions": {
    "sizes": ["XS", "S", "M", "L", "XL"],
    "colors": ["Black", "White", "Red"],
    "brands": ["Brand1", "Brand2"],
    "materials": ["Cotton", "Denim"],
    "priceRange": {
      "min": 10,
      "max": 200
    }
  },
  "appliedFilters": {...}
}
```

#### Get Product by ID
```
GET /api/products/:id
```

#### Search Products
```
GET /api/products/search?q=search_term&limit=10
```

#### Get Trending Products
```
GET /api/products/trending
```

#### Get New Arrivals
```
GET /api/products/new-arrivals
```

### Categories

#### Get All Categories
```
GET /api/categories
```

#### Get Subcategories
```
GET /api/subcategories?categoryId=1
```

### Filter Options

#### Get Available Filter Options
```
GET /api/filters
```

Returns all available filter values (sizes, colors, brands, materials, price range).

## Installation

1. **Install Dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Start the Server:**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

3. **Server will start on:** `http://localhost:3000`

## Configuration

### CORS Settings
The server is configured to accept requests from `http://localhost:8081` (your frontend dev server).

### Mock Data
The server includes comprehensive mock data with:
- 8 sample products with realistic attributes
- 4 categories with subcategories
- Product images, sizes, colors, brands, and materials
- Price ranges and stock quantities

## Frontend Integration

The frontend is already configured to work with this backend. Key integration points:

1. **API Base URL**: Configured to `/api` (proxied to `http://localhost:3000/api`)
2. **Filter Integration**: ProductList component uses the new filtering API
3. **Search**: Integrated with the search endpoint
4. **Trending/New Arrivals**: ProductSection uses dedicated endpoints

## Example API Calls

### Basic Product Filtering
```javascript
// Get all products
const products = await fetch('/api/products');

// Filter by category and price
const filtered = await fetch('/api/products?categoryId=1&minPrice=20&maxPrice=100');

// Search for products
const searchResults = await fetch('/api/products/search?q=shirt&limit=5');

// Get trending products
const trending = await fetch('/api/products/trending');
```

### Advanced Filtering
```javascript
// Complex filter with multiple criteria
const filters = {
  categoryId: 1,
  sizes: ['M', 'L'],
  colors: ['Black', 'Blue'],
  brands: ['Nike', 'Adidas'],
  minPrice: 30,
  maxPrice: 150,
  sortBy: 'price-low',
  page: 1,
  limit: 20
};

const params = new URLSearchParams();
Object.entries(filters).forEach(([key, value]) => {
  if (Array.isArray(value)) {
    params.append(key, value.join(','));
  } else {
    params.append(key, value.toString());
  }
});

const results = await fetch(`/api/products?${params.toString()}`);
```

## Data Structure

### Product Object
```javascript
{
  id: 1,
  productName: "Classic White T-Shirt",
  status: "active",
  stockQuantity: 100,
  price: "29.99",
  discountPrice: "24.99",
  description: "Comfortable cotton t-shirt",
  createdAt: "2024-01-15T10:00:00Z",
  categoryId: 1,
  subCategoryId: 1,
  brand: "BasicWear",
  material: "Cotton",
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  colors: ["White", "Black", "Navy", "Gray"],
  rating: 4.5,
  images: [...]
}
```

## Error Handling

The API includes comprehensive error handling:
- 404 for not found resources
- 500 for server errors
- Proper error messages in JSON format
- Graceful fallbacks to mock data when needed

## Development

### Adding New Products
Edit the `products` array in `server.js` to add new products with the required attributes.

### Adding New Filter Options
Update the filter logic in the `matchesFilters` function to support new filter types.

### Extending the API
Add new endpoints by following the existing pattern in `server.js`.

## Troubleshooting

1. **CORS Issues**: Ensure the frontend is running on `http://localhost:8081`
2. **Port Conflicts**: Change the PORT variable in `server.js` if 3000 is in use
3. **API Not Responding**: Check that the server is running and accessible

## Next Steps

- Add database integration (MongoDB, PostgreSQL)
- Implement user authentication
- Add cart and wishlist persistence
- Add image upload functionality
- Implement caching for better performance 