import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import ProductCard from './ProductCard';

interface RelatedProductsProps {
  products: Array<{
    id: string | number;
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
    rating: number;
    isNew?: boolean;
    isOnSale?: boolean;
    productId?: number;
  }>;
}

const RelatedProducts: React.FC<RelatedProductsProps> = ({ products }) => {
  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-3 w-3 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <section className="py-12 sm:py-16 bg-gray-50 dark:bg-gray-950 w-full overflow-hidden transition-colors rounded-2xl shadow-lg mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 px-4">
            Related Products
          </h2>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-xl sm:max-w-2xl mx-auto px-4">
            You might also like these products
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {products.length > 0 ? (
            products.map((product, index) => (
              <div
                key={product.id}
                className="w-full h-full animate-fade-in-up opacity-0"
                style={{ animation: `fadeInUp 0.7s cubic-bezier(0.23, 1, 0.32, 1) forwards`, animationDelay: `${index * 100}ms` }}
              >
                <ProductCard
                  id={String(product.id)}
                  name={product.name}
                  price={product.price}
                  originalPrice={product.originalPrice}
                  image={product.image}
                  rating={product.rating}
                  isNew={product.isNew}
                  isOnSale={product.isOnSale}
                  productId={Number(product.id)}
                />
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="max-w-md mx-auto">
                <img 
                  src="/images/nodata.jpg" 
                  alt="No related products" 
                  className="w-full max-w-xs mx-auto mb-6 rounded-lg shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">
                  No related products
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Check out our other products instead!
                </p>
              </div>
            </div>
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

export default RelatedProducts;