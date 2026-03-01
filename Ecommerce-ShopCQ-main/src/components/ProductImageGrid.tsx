import React from 'react';
import { Package } from 'lucide-react';
import { Product, ProductImage, getImageSource } from '../api';

interface ProductImageGridProps {
  selectedProduct: Product;
}

const ProductImageGrid: React.FC<ProductImageGridProps> = ({ selectedProduct }) => {
  return (
    <div>
      {selectedProduct.images && selectedProduct.images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {selectedProduct.images.map((image, index) => (
            <div key={index} className="relative group">
              <img
                src={getImageSource(image, selectedProduct.id)} 
                alt={`${selectedProduct.productName} - Image ${index + 1}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) {
                    fallback.classList.remove('hidden');
                  }
                }}
              />
              <div className="hidden w-full h-full flex items-center justify-center bg-gray-100">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="max-w-md mx-auto">
            <img 
              src="/images/nodata.jpg" 
              alt="No images available" 
              className="w-full max-w-xs mx-auto mb-4 rounded-lg shadow-lg"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
            <p className="text-gray-600 dark:text-gray-400 font-medium">No images available for this product</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductImageGrid; 