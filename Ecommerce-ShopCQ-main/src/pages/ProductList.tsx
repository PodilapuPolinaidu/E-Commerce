import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import ProductFilters from '../components/ProductFilters';
import { productsAPI, Product, Category, SubCategory, getImageUrl } from '../api';

interface DisplayProduct {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  isNew: boolean;
  isOnSale: boolean;
  category: string;
  subCategory: string;
  size?: string[];
  color?: string[];
  brand?: string;
  fabric?: string;
  gender?: string;
  productType?: string;
  sleeveType?: string;
  fitType?: string;
  pattern?: string;
  accessoryType?: string;
  material?: string;
  stockQuantity: number;
  description: string;
  isFeatured?: boolean;
}

const ProductList: React.FC = () => {
  const { category, subcategory } = useParams();
  const location = useLocation();
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, any>>({});

  const [products, setProducts] = useState<DisplayProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const slugify = (str: string) =>
    str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // Callback to receive filtered products from ProductFilters
  const handleProductsLoad = useCallback((filteredProducts: any[], totalCount: number) => {
    // Convert backend Product format to DisplayProduct format
    const displayProducts: DisplayProduct[] = filteredProducts.map((product) => ({
      id: product.id.toString(),
      name: product.productName,
      price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
      originalPrice: product.discountPrice ? (typeof product.discountPrice === 'string' ? parseFloat(product.discountPrice) : product.discountPrice) : undefined,
      image: product.images && product.images.length > 0 ? product.images[0].imageUrl : '',
      rating: 4.5, // Default rating since it's not in the backend
      isNew: new Date(product.createdAt).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000, // New if created within 30 days
      isOnSale: !!product.discountPrice,
      category: product.category?.name || '',
      subCategory: product.subcategory?.name || '',
      size: product.sizeIds?.map((id: any) => id.toString()) || [],
      color: product.colorIds?.map((id: any) => id.toString()) || [],
      brand: product.brand || '',
      fabric: product.fabricId?.toString() || '',
      gender: product.gender || '',
      productType: product.productType || '',
      sleeveType: product.sleeveTypeId?.toString() || '',
      fitType: product.fitTypeId?.toString() || '',
      pattern: product.patternId?.toString() || '',
      accessoryType: product.accessoryType || '',
      material: product.material || '',
      stockQuantity: product.stockQuantity || 0,
      description: product.description || '',
      isFeatured: product.isFeatured || false,
    }));
    
    setProducts(displayProducts);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // First, fetch categories and subcategories to get the IDs
        const [categoriesData, subCategoriesData] = await Promise.all([
          productsAPI.getCategories(),
          productsAPI.getSubCategories(),
        ]);

        // Filter active categories and subcategories
        const activeCategories = categoriesData.filter((cat: Category) => cat.isActive);
        const activeSubCategories = subCategoriesData.filter(
          (sub: SubCategory) => sub.isActive && sub.category.isActive
        );

        setCategories(activeCategories);
        setSubCategories(activeSubCategories);

        // Set initial filters based on URL parameters (both route params and query params)
        const initialFilters: any = {};

        // Read all query parameters for filters
        const searchParams = new URLSearchParams(location.search);
        searchParams.forEach((value, key) => {
          // Convert numeric values to numbers, arrays to arrays
          if (value.includes(',')) {
            // Array value
            initialFilters[key] = value.split(',').map((v) => isNaN(Number(v)) ? v : Number(v));
          } else if (!isNaN(Number(value))) {
            initialFilters[key] = Number(value);
          } else if (value === 'true' || value === 'false') {
            initialFilters[key] = value === 'true';
          } else {
            initialFilters[key] = value;
          }
        });

        // Fallback to route params for category/subcategory if not in query
        if (!initialFilters.categoryId && category) {
          const cat = activeCategories.find((c: Category) => slugify(c.name) === category);
          if (cat) {
            initialFilters.categoryId = cat.id;
          }
        }
        if (!initialFilters.subcategoryId && subcategory) {
          const sub = activeSubCategories.find((s: SubCategory) => slugify(s.name) === subcategory);
          if (sub) {
            initialFilters.subcategoryId = sub.id;
          }
        }

        setSelectedFilters(initialFilters);
      } catch (err: any) {
        console.error('❌ Failed to fetch initial data:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [category, subcategory, location.search]); // Re-run when category, subcategory, or query params change

  // Since ProductFilters now handles all filtering via API, we just use the products directly
  const filteredProducts = products;

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      case 'sold-count':
        // This would need soldCount in DisplayProduct interface
        return 0;
      case 'stock':
        return b.stockQuantity - a.stockQuantity;
      default:
        return 0;
    }
  });

  const getCategoryTitle = () => {
    const sub = subCategories.find((sc) => slugify(sc.name) === subcategory);
    if (sub) return `${sub.category.name} - ${sub.name}`;

    const cat = categories.find((c) => slugify(c.name) === category);
    return cat?.name || 'All Products';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="animate-spin h-10 w-10 border-2 border-pink-500 border-b-transparent rounded-full mx-auto" />
            <p className="mt-4 text-gray-600 dark:text-gray-300">Loading products...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">Error: {error}</div>
            <button
              onClick={() => window.location.reload()}
              className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 animate-fade-in-up">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-0 tracking-tight flex items-center gap-3">
            {getCategoryTitle()}
          </h1>
          <div className="flex items-center gap-4">
            <span className="inline-block bg-gradient-to-r from-pink-500 to-blue-500 text-white text-sm font-semibold px-4 py-1 rounded-full shadow-md">
              {sortedProducts.length} product{sortedProducts.length === 1 ? '' : 's'} found
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <ProductFilters
              sortBy={sortBy}
              setSortBy={setSortBy}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              selectedCategory={category || 'all'}
              selectedSubcategory={subcategory}
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
              onProductsLoad={handleProductsLoad}
              loading={loading}
              setLoading={setLoading}
            />
          </div>
          
          <div className="lg:w-3/4">
            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedProducts.map((product) => (
                  <ProductCard key={product.id} {...product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <img 
                    src="/images/filters.png" 
                    alt="No products found" 
                    className="w-full max-w-xs mx-auto mb-6 rounded-lg shadow-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    No products found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Try adjusting your filters or search criteria to find what you're looking for.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedFilters({});
                      setPriceRange([0, 10000]);
                    }}
                    className="inline-flex items-center gap-2 bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-medium"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductList;
