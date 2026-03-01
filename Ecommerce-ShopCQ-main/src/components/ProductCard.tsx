import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { getImageUrl } from '../api';

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  isNew?: boolean;
  isOnSale?: boolean;
  productId?: number; // For API integration
}

const ProductCard: React.FC<ProductCardProps> = ({
  id,
  name,
  price,
  originalPrice,
  image,
  rating,
  isNew,
  isOnSale,
  productId,
}) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Black');
  const [showOptions, setShowOptions] = useState(false);
  const { state: wishlistState, addToWishlist, removeFromWishlist } = useWishlist();
  const isWishlisted = wishlistState.items.some(w => w.productId === id || w.id === id);

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const colors = ['Black', 'White', 'Blue', 'Red', 'Green', 'Gray'];

  // Determine if size/color is required (e.g., not for Accessories)
  const requiresSizeColor = !(name.toLowerCase().includes('accessor') || name.toLowerCase().includes('wallet') || name.toLowerCase().includes('belt'));

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please log in to add items to cart');
      return;
    }

    if (requiresSizeColor && (!selectedSize || !selectedColor)) {
      toast.error('Please select size and color');
      return;
    }

    try {
      await addToCart({
        id,
        name,
        price,
        image,
        size: requiresSizeColor ? selectedSize : undefined,
        color: requiresSizeColor ? selectedColor : undefined,
        quantity: 1,
        productId,
      });
      toast.success('Added to cart!');
      setShowOptions(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart');
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (isWishlisted) {
      // Find the wishlist item to get its ID for removal
      const wishlistItem = wishlistState.items.find(w => w.productId === id || w.id === id);
      if (wishlistItem) {
        await removeFromWishlist(wishlistItem.id);
      }
    } else {
      await addToWishlist({ productId: id });
    }
  };

  return (
    <Link to={`/product/${id}`} className="block group cursor-pointer">
      <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden w-full border border-transparent hover:border-pink-400 hover:shadow-2xl transition-all duration-300 before:absolute before:inset-0 before:rounded-2xl before:bg-gradient-to-br before:from-pink-200 before:to-blue-200 before:opacity-0 hover:before:opacity-40 before:transition-opacity before:duration-300">
        {/* Wishlist Heart Button */}
        <div className="absolute top-3 right-3 z-20 pointer-events-none">
          <button
            className="p-1 rounded-full bg-white/80 hover:bg-pink-100 transition-colors shadow-md pointer-events-auto"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={handleWishlistToggle}
          >
            <Heart className={`h-6 w-6 ${isWishlisted ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`} />
          </button>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2 pointer-events-none">
          {isNew && (
            <span className="bg-gradient-to-r from-green-400 to-green-600 text-white text-xs font-bold px-2 py-1 rounded shadow-md">NEW</span>
          )}
          {isOnSale && (
            <span className="bg-gradient-to-r from-pink-500 to-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow-md">SALE</span>
          )}
        </div>

        {/* Image */}
        <div className="w-full aspect-square bg-gray-100 rounded-2xl overflow-hidden flex items-center justify-center">
          <img
            src={getImageUrl(image)}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
            }}
            draggable={false}
          />
        </div>

        {/* Product Info */}
        <div className="p-4">
          <h3 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-pink-600 transition-colors">
            {name}
          </h3>

          {/* Rating */}
          <div className="flex items-center mb-2">
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-xs">
                  {i < Math.floor(rating) ? '★' : '☆'}
                </span>
              ))}
            </div>
            <span className="text-xs text-gray-500 ml-1">({rating})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg font-bold text-pink-600">
              ₹{typeof price === 'number' && !isNaN(price) ? price.toFixed(2) : 'N/A'}
            </span>
            {typeof originalPrice === 'number' && originalPrice > price ? (
              <span className="text-sm text-gray-400 line-through">
                ₹{originalPrice.toFixed(2)}
              </span>
            ) : null}
          </div>
        </div>

        {/* Size and Color Options Modal */}
        {showOptions && requiresSizeColor && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">Select Options</h3>
              
              {/* Size Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
                <div className="grid grid-cols-3 gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 px-3 text-sm border rounded-md transition-colors ${
                        selectedSize === size
                          ? 'border-pink-600 bg-pink-50 text-pink-600'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="grid grid-cols-3 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`py-2 px-3 text-sm border rounded-md transition-colors ${
                        selectedColor === color
                          ? 'border-pink-600 bg-pink-50 text-pink-600'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => setShowOptions(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-md transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;

