import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import { productsAPI, Product, getImageUrl } from '../api';

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  type?: 'trending' | 'new-arrivals' | 'all';
}

const ProductSection: React.FC<ProductSectionProps> = ({ 
  title, 
  subtitle, 
  type = 'all' 
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log(`🔄 [${type}] Starting to fetch products...`);
        
        let filteredProducts: Product[] = [];
        
        const allProducts = await productsAPI.getAll();
        console.log(`📦 [${type}] Total products fetched: ${allProducts.length}`, allProducts);
        
        if (!Array.isArray(allProducts) || allProducts.length === 0) {
          console.log(`❌ [${type}] No products available`);
          setProducts([]);
          setLoading(false);
          return;
        }
        
        switch (type) {
          case 'trending':
            // For trending: prioritize products with discounts, then by stock quantity
            filteredProducts = allProducts
              .filter(product => product.status === 'active')
              .sort((a, b) => {
                // First priority: products with discounts
                const aHasDiscount = !!a.discountPrice;
                const bHasDiscount = !!b.discountPrice;
                if (aHasDiscount && !bHasDiscount) return -1;
                if (!aHasDiscount && bHasDiscount) return 1;
                
                // Second priority: products with higher stock (more popular)
                return b.stockQuantity - a.stockQuantity;
              })
              .slice(0, 4);
            break;
            
          case 'new-arrivals':
            // For new arrivals: most recently created products
            filteredProducts = allProducts
              .filter(product => product.status === 'active')
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .slice(0, 4);
            break;
            
          default:
            // For all: just take the first 6 active products
            filteredProducts = allProducts
              .filter(product => product.status === 'active')
              .slice(0, 6);
        }
        
        console.log(`📦 [${type}] Total products fetched: ${filteredProducts.length}`, filteredProducts);
        
        if (!Array.isArray(filteredProducts) || filteredProducts.length === 0) {
          console.log(`❌ [${type}] No products available`);
          setProducts([]);
          setLoading(false);
          return;
        }
        
        console.log(`✅ [${type}] Filtered ${filteredProducts.length} products:`, filteredProducts);
        
        // Set products and ensure loading is false
        setProducts(filteredProducts);
        setLoading(false);
      } catch (err) {
        console.error(`❌ [${type}] Failed to fetch products:`, err);
        setError(err instanceof Error ? err.message : 'Failed to fetch products');
        setProducts([]);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [type]);

  return (
    <section className="py-12 sm:py-16 bg-gray-50 dark:bg-gray-950 w-full overflow-hidden transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 px-4">
            {title}
          </h2>
          {subtitle && (
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-xl sm:max-w-2xl mx-auto px-4">
              {subtitle}
            </p>
          )}
        </div>
        {/* Products grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {loading ? (
            // Loading skeleton
            [...Array(4)].map((_, index) => (
              <div key={index} className="animate-pulse w-full h-full bg-white dark:bg-gray-900 rounded-xl shadow-md p-4 border border-gray-200 dark:border-gray-800">
                <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                <div className="bg-gray-200 h-4 rounded mb-2"></div>
                <div className="bg-gray-200 h-4 rounded w-1/2"></div>
              </div>
            ))
          ) : error ? (
            // Error state
            <div className="col-span-full text-center py-8">
              <p className="text-red-500 text-lg">Error: {error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            // Empty state
            <div className="col-span-full text-center py-12">
              <div className="max-w-md mx-auto">
                <img 
                  src="/images/nodata.jpg" 
                  alt="No products available" 
                  className="w-full max-w-xs mx-auto mb-6 rounded-lg shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">
                  No products available
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Check back soon for new arrivals!
                </p>
              </div>
            </div>
          ) : (
            // Products - Modern rendering
            products.map((product, index) => {
              let imageUrl = '/placeholder.jpg';
              if (product.images && product.images.length > 0) {
                const firstImage = product.images.find(img => img.isActive) || product.images[0];
                if (firstImage) {
                  imageUrl = getImageUrl(firstImage.imagePath);
                }
              }

              return (
                <div
                  key={`${type}-${product.id}`}
                  className="w-full h-full animate-fade-in-up opacity-0 animate-delay-[${index * 100}ms]"
                  style={{ animation: `fadeInUp 0.7s cubic-bezier(0.23, 1, 0.32, 1) forwards`, animationDelay: `${index * 100}ms` }}
                >
                  <ProductCard
                    id={String(product.id)}
                    name={product.productName}
                    price={parseFloat(product.discountPrice || product.price)}
                    originalPrice={
                      product.discountPrice
                        ? parseFloat(product.price)
                        : undefined
                    }
                    image={imageUrl}
                    rating={4.5}
                    isNew={type === 'new-arrivals' && 
                      (new Date().getTime() - new Date(product.createdAt).getTime()) < (7 * 24 * 60 * 60 * 1000)}
                    isOnSale={!!product.discountPrice}
                    productId={product.id}
                  />
                </div>
              );
            })
          )}
        </div>
        <div className="text-center mt-8 sm:mt-12">
          <Link to="/products">
            <button className="btn-secondary mx-4">View All Products</button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductSection;
