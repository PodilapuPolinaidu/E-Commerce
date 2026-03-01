# 🛍️ Frontend Product Filtering Implementation Guide

## 📋 Overview

This guide explains how to implement a dynamic product filtering system in your frontend that allows users to:
1. Select categories and subcategories from dropdowns
2. Apply additional filters (price, size, color, gender, etc.)
3. See filtered results update in real-time
4. Clear filters and start over

## 🏗️ Architecture

### Backend API Support
Your NestJS backend already supports comprehensive filtering through the `/products` endpoint with these parameters:

```typescript
interface FilterProductDto {
  categoryId?: number;           // Filter by category
  subcategoryId?: number;        // Filter by subcategory
  gender?: 'men' | 'women' | 'unisex' | 'kids';
  minPrice?: number;             // Minimum price
  maxPrice?: number;             // Maximum price
  sizeIds?: number[];            // Array of size IDs
  colorIds?: number[];           // Array of color IDs
  productType?: 'clothing' | 'accessory';
  brand?: string;                // Brand name
  isFeatured?: boolean;          // Featured products only
  search?: string;               // Search in name/description
  page?: number;                 // Pagination
  limit?: number;                // Items per page
}
```

### Frontend State Management
```typescript
interface FilterState {
  categoryId: number | null;
  subCategoryId: number | null;
  minPrice: string;
  maxPrice: string;
  gender: string;
  sizes: number[];
  colors: number[];
  brands: string[];
  isFeatured: boolean;
}
```

## 🎯 Implementation Steps

### Step 1: Load Initial Data

```javascript
// Load categories and backend data on component mount
async function initializeFilters() {
  const [categories, sizes, colors] = await Promise.all([
    fetch('/categories').then(r => r.json()),
    fetch('/backend-data/sizes').then(r => r.json()),
    fetch('/backend-data/colors').then(r => r.json())
  ]);
  
  setCategories(categories);
  setSizes(sizes);
  setColors(colors);
}
```

### Step 2: Handle Category Selection

```javascript
async function handleCategoryChange(categoryId) {
  // Update filters
  setFilters(prev => ({
    ...prev,
    categoryId,
    subCategoryId: null // Reset subcategory
  }));

  // Load subcategories for selected category
  if (categoryId) {
    const category = await fetch(`/categories/${categoryId}`).then(r => r.json());
    setSubcategories(category.subcategories || []);
  } else {
    setSubcategories([]);
  }

  // Load filtered products
  await loadProducts({
    ...filters,
    categoryId,
    subCategoryId: null
  });
}
```

### Step 3: Build API Query Parameters

```javascript
function buildQueryParams(filters) {
  const params = new URLSearchParams();
  
  if (filters.categoryId) params.append('categoryId', filters.categoryId);
  if (filters.subCategoryId) params.append('subcategoryId', filters.subCategoryId);
  if (filters.minPrice) params.append('minPrice', filters.minPrice);
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
  if (filters.gender) params.append('gender', filters.gender);
  if (filters.sizes.length > 0) params.append('sizeIds', filters.sizes.join(','));
  if (filters.colors.length > 0) params.append('colorIds', filters.colors.join(','));
  if (filters.isFeatured) params.append('isFeatured', 'true');
  
  return params.toString();
}
```

### Step 4: Load Filtered Products

```javascript
async function loadProducts(currentFilters = filters) {
  setLoading(true);
  
  try {
    const queryParams = buildQueryParams(currentFilters);
    const response = await fetch(`/products?${queryParams}`);
    const data = await response.json();
    
    setProducts(data.products || []);
    setTotalCount(data.total || 0);
  } catch (error) {
    console.error('Error loading products:', error);
    setProducts([]);
  } finally {
    setLoading(false);
  }
}
```

## 🎨 UI Components

### Category/Subcategory Dropdowns

```jsx
<div className="category-filters">
  <select 
    value={filters.categoryId || ''} 
    onChange={(e) => handleCategoryChange(e.target.value ? Number(e.target.value) : null)}
  >
    <option value="">Select Category</option>
    {categories.map(category => (
      <option key={category.id} value={category.id}>
        {category.name}
      </option>
    ))}
  </select>

  <select 
    value={filters.subCategoryId || ''} 
    onChange={(e) => handleSubcategoryChange(e.target.value ? Number(e.target.value) : null)}
    disabled={!filters.categoryId}
  >
    <option value="">Select Subcategory</option>
    {subcategories.map(subcategory => (
      <option key={subcategory.id} value={subcategory.id}>
        {subcategory.name}
      </option>
    ))}
  </select>
</div>
```

### Filter Controls

```jsx
<div className="filter-controls">
  {/* Price Range */}
  <div className="price-range">
    <input
      type="number"
      placeholder="Min Price"
      value={filters.minPrice}
      onChange={(e) => updateFilter('minPrice', e.target.value)}
    />
    <span>-</span>
    <input
      type="number"
      placeholder="Max Price"
      value={filters.maxPrice}
      onChange={(e) => updateFilter('maxPrice', e.target.value)}
    />
  </div>

  {/* Size Checkboxes */}
  <div className="size-filters">
    <h3>Sizes</h3>
    {sizes.map(size => (
      <label key={size.id}>
        <input
          type="checkbox"
          checked={filters.sizes.includes(size.id)}
          onChange={(e) => handleSizeChange(size.id, e.target.checked)}
        />
        {size.name}
      </label>
    ))}
  </div>

  {/* Color Checkboxes */}
  <div className="color-filters">
    <h3>Colors</h3>
    {colors.map(color => (
      <label key={color.id}>
        <input
          type="checkbox"
          checked={filters.colors.includes(color.id)}
          onChange={(e) => handleColorChange(color.id, e.target.checked)}
        />
        {color.name}
      </label>
    ))}
  </div>
</div>
```

### Active Filters Display

```jsx
<div className="active-filters">
  {getActiveFilters().map((filter, index) => (
    <div key={index} className="filter-tag">
      <span>{filter.label}: {filter.value}</span>
      <button onClick={() => removeFilter(filter.key)}>×</button>
    </div>
  ))}
</div>
```

## 🔄 Real-time Filtering

### Option 1: Immediate Updates
```javascript
// Update products immediately when any filter changes
useEffect(() => {
  loadProducts();
}, [filters]); // Re-run when filters change
```

### Option 2: Debounced Updates
```javascript
// Update products with a delay to avoid too many API calls
useEffect(() => {
  const timeoutId = setTimeout(() => {
    loadProducts();
  }, 500); // 500ms delay

  return () => clearTimeout(timeoutId);
}, [filters]);
```

### Option 3: Manual Apply Button
```javascript
// Only update when user clicks "Apply Filters"
function applyFilters() {
  loadProducts();
}
```

## 📱 Responsive Design

```css
.filter-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

@media (max-width: 768px) {
  .filter-section {
    grid-template-columns: 1fr;
  }
  
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}
```

## 🎯 Advanced Features

### 1. URL State Management
```javascript
// Sync filters with URL parameters
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const filtersFromUrl = {
    categoryId: urlParams.get('categoryId') ? Number(urlParams.get('categoryId')) : null,
    subCategoryId: urlParams.get('subCategoryId') ? Number(urlParams.get('subCategoryId')) : null,
    // ... other filters
  };
  setFilters(filtersFromUrl);
}, []);

// Update URL when filters change
useEffect(() => {
  const urlParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== '' && (Array.isArray(value) ? value.length > 0 : true)) {
      urlParams.set(key, Array.isArray(value) ? value.join(',') : value.toString());
    }
  });
  
  const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
  window.history.pushState({}, '', newUrl);
}, [filters]);
```

### 2. Filter Persistence
```javascript
// Save filters to localStorage
useEffect(() => {
  localStorage.setItem('productFilters', JSON.stringify(filters));
}, [filters]);

// Load filters from localStorage on mount
useEffect(() => {
  const savedFilters = localStorage.getItem('productFilters');
  if (savedFilters) {
    setFilters(JSON.parse(savedFilters));
  }
}, []);
```

### 3. Loading States
```javascript
function ProductList() {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);

  if (loading) {
    return <div className="loading-spinner">Loading products...</div>;
  }

  return (
    <div className="products-grid">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
```

## 🧪 Testing

Use the provided PowerShell script to test the filtering API:

```powershell
.\test-product-filtering.ps1
```

This will test various filter combinations and show you the expected results.

## 📁 Files Provided

1. **`frontend-filtering-example.html`** - Complete HTML implementation
2. **`frontend-filtering-react.tsx`** - React TypeScript component
3. **`test-product-filtering.ps1`** - API testing script
4. **`FRONTEND_FILTERING_GUIDE.md`** - This guide

## 🚀 Quick Start

1. **For HTML/JavaScript**: Open `frontend-filtering-example.html` in a browser
2. **For React**: Copy the component from `frontend-filtering-react.tsx`
3. **Test API**: Run `.\test-product-filtering.ps1` to verify backend functionality

## 💡 Best Practices

1. **Debounce API calls** to avoid overwhelming the server
2. **Show loading states** during API calls
3. **Handle errors gracefully** with user-friendly messages
4. **Use URL state** for bookmarkable/shareable filtered views
5. **Implement pagination** for large product lists
6. **Cache filter options** (sizes, colors, categories) to avoid repeated API calls
7. **Provide clear visual feedback** for active filters
8. **Make filters accessible** with proper ARIA labels and keyboard navigation

## 🔧 Troubleshooting

### Common Issues:

1. **CORS Errors**: Ensure your backend has CORS configured properly
2. **Filter not working**: Check that the filter parameter names match the API
3. **No products returned**: Verify that products exist with the specified criteria
4. **Performance issues**: Implement debouncing and pagination

### Debug Tips:

1. Check browser network tab for API calls
2. Verify filter parameters in URL
3. Test API endpoints directly with tools like Postman
4. Check browser console for JavaScript errors

---

This implementation provides a complete, production-ready filtering system that can be easily integrated into any frontend framework! 