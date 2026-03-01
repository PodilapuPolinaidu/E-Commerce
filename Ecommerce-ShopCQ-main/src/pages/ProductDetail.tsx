import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart, ShoppingCart, Share2, ChevronRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import RelatedProducts from '../components/RelatedProducts';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { productsAPI, Product, getImageUrl } from '../api';
import { toast } from 'sonner';
import { useWishlist } from '../contexts/WishlistContext';
import { backendDataAPI, Size, Color } from '../api';

const StarRating = ({ rating, setRating, interactive = false }: { rating: number, setRating?: (r: number) => void, interactive?: boolean }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`text-2xl transition-colors ${
            (hovered !== null ? star <= hovered : star <= rating)
              ? 'text-yellow-400'
              : 'text-gray-300 dark:text-gray-600'
          } ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
          onMouseEnter={interactive ? () => setHovered(star) : undefined}
          onMouseLeave={interactive ? () => setHovered(null) : undefined}
          onClick={interactive && setRating ? () => setRating(star) : undefined}
          aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { state: wishlistState, addToWishlist, removeFromWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [allSizes, setAllSizes] = useState<Size[]>([]);
  const [allColors, setAllColors] = useState<Color[]>([]);

  useEffect(() => {
    async function fetchData() {
      const sizes = await backendDataAPI.sizes.getAll();
      const colors = await backendDataAPI.colors.getAll();
      setAllSizes(sizes);
      setAllColors(colors);
    }
    fetchData();
  }, []);

  // Compute isWishlisted from context
  const isWishlisted = wishlistState.items.some(w => w.productId === product?.id?.toString() || w.id === product?.id?.toString());

  // Exclude Accessories, Watches, Wallets from requiring size/color
  const nameLower = product?.productName?.toLowerCase() || '';
  const categoryLower = product?.category?.name?.toLowerCase() || '';
  const requiresSizeColor = !(
    categoryLower.includes('accessor') ||
    nameLower.includes('accessor') ||
    nameLower.includes('wallet') ||
    nameLower.includes('watch')
  );

  // Map product.sizeIds/colorIds to names
  const productSizeNames = product?.sizes && product.sizes.length > 0
    ? product.sizes
    : (product?.sizeIds && allSizes.length > 0
        ? allSizes.filter(size => product.sizeIds.map(Number).includes(size.id)).map(size => size.name)
        : []);

  const productColorNames = product?.colors && product.colors.length > 0
    ? product.colors
    : (product?.colorIds && allColors.length > 0
        ? allColors.filter(color => product.colorIds.map(Number).includes(color.id)).map(color => color.name)
        : []);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const data = await productsAPI.getById(parseInt(id));
        setProduct(data);

        // Set product images from the new structure
        if (data.images && data.images.length > 0) {
          const imageUrls = data.images
            .filter(img => img.isActive)
            .map(img => getImageUrl(img.imagePath));
          setImages(imageUrls);
        } else {
          setImages([]);
        }
      } catch (err: any) {
        console.error('Failed to fetch product:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (!product) return;
    productsAPI.getAll().then((allProducts: Product[]) => {
      const filtered = allProducts.filter(
        (p) =>
          p.id !== product.id &&
          p.categoryId === product.categoryId &&
          p.subCategoryId === product.subCategoryId
      );
      setRelatedProducts(filtered);
    });
  }, [product]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please log in to add items to cart');
      return;
    }

    if (requiresSizeColor && (!selectedSize || !selectedColor)) {
      toast.error('Please select size and color');
      return;
    }
    if (!product) return;

    try {
      await addToCart({
        id: product.id.toString(),
        name: product.productName,
        price: parseFloat(product.discountPrice || product.price),
        image: images[0] || '/placeholder.jpg',
        quantity,
        size: requiresSizeColor ? selectedSize : undefined,
        color: requiresSizeColor ? selectedColor : undefined,
        productId: product.id,
      });
      toast.success('Added to cart!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="text-center py-12">
            <div className="animate-spin h-10 w-10 border-2 border-pink-500 border-b-transparent rounded-full mx-auto" />
            <p className="mt-4 text-gray-600">Loading product details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="text-center py-12">
            <div className="text-red-600 text-lg mb-4">Error: {error || 'Product not found'}</div>
            <Link
              to="/products"
              className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition-colors"
            >
              Back to Products
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="mb-4 flex text-xs sm:text-sm text-gray-600 dark:text-gray-300">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="mx-1 h-4 w-4" />
          <Link to="/products" className="hover:text-primary">Products</Link>
          <ChevronRight className="mx-1 h-4 w-4" />
          <span className="font-medium">{product.productName}</span>
        </nav>
        {/* Product Section */}
        <div className="flex flex-col md:flex-row gap-10 md:gap-16 bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-4 md:p-8">
          {/* Image Gallery */}
          <div className="flex-1 flex flex-col gap-4">
            {/* Main Product Image */}
            <div className="w-full max-w-md aspect-square bg-gray-100 rounded-2xl overflow-hidden flex items-center justify-center mx-auto">
              <img
                src={images[selectedImage]}
                alt={product.productName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
                }}
                draggable={false}
              />
            </div>
            {/* Thumbnails */}
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(i)}
                className="border-2 rounded-lg overflow-hidden w-16 h-16 sm:w-20 sm:h-20 aspect-square"
              >
                <img
                  src={img}
                  alt="thumb"
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </button>
            ))}
          </div>
          {/* Product Info */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded font-semibold">{product.category?.name || 'Category'}</span>
              <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded font-semibold">{'Brand'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1">{product.productName}</h1>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-lg">{i < Math.floor(4.5) ? '★' : '☆'}</span>
                ))}
              </div>
              <span className="text-xs text-gray-500 ml-1">(12 reviews)</span>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl font-bold text-primary">₹{parseFloat(product.discountPrice || product.price).toFixed(2)}</span>
              {product.discountPrice && (
                <span className="line-through text-gray-400 text-lg">₹{parseFloat(product.price).toFixed(2)}</span>
              )}
            </div>
            {/* Size/Color selection UI */}
            {requiresSizeColor && (
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                {/* Size selection */}
                {productSizeNames.length > 0 && (
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
                    <div className="flex flex-wrap gap-2">
                      {productSizeNames.map((size: string) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`py-2 px-3 text-sm border rounded-md transition-colors ${selectedSize === size ? 'border-pink-600 bg-pink-50 text-pink-600' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {/* Color selection */}
                {productColorNames.length > 0 && (
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                    <div className="flex flex-wrap gap-2">
                      {productColorNames.map((color: string) => (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          className={`py-2 px-3 text-sm border rounded-md transition-colors ${selectedColor === color ? 'border-pink-600 bg-pink-50 text-pink-600' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* Quantity Selector */}
            <div className="flex items-center gap-4 mb-2">
              <h4 className="font-semibold text-base">Quantity</h4>
              <div className="flex items-center border rounded-lg overflow-hidden shadow-sm">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-1 text-lg font-bold text-gray-700 dark:text-white bg-gray-100 dark:bg-gray-800 hover:bg-primary/10 transition"
                >-</button>
                <span className="px-4 py-1 text-base font-semibold text-gray-900 dark:text-white bg-white dark:bg-gray-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="px-3 py-1 text-lg font-bold text-gray-700 dark:text-white bg-gray-100 dark:bg-gray-800 hover:bg-primary/10 transition"
                >+</button>
              </div>
            </div>
            {/* Add to Cart & Buy Now */}
            <div className="flex gap-4 mt-4">
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-primary hover:bg-primary/90 text-white text-lg font-bold py-3 rounded-lg shadow-lg transition-all duration-200"
                disabled={product.stockQuantity <= 0}
              >
                <ShoppingCart className="mr-2" />
                {product.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock'}
              </Button>
              <Button
                className="flex-1 bg-pink-600 hover:bg-pink-700 text-white text-lg font-bold py-3 rounded-lg shadow-lg transition-all duration-200"
                disabled={product.stockQuantity <= 0}
              >
                Buy Now
              </Button>
              <button
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                onClick={async () => {
                  if (!product) return;
                  if (isWishlisted) {
                    // Find the wishlist item to get its ID for removal
                    const wishlistItem = wishlistState.items.find(w => w.productId === product.id.toString() || w.id === product.id.toString());
                    if (wishlistItem) {
                      await removeFromWishlist(wishlistItem.id);
                    }
                  } else {
                    await addToWishlist({ productId: product.id });
                  }
                }}
                className={`ml-2 p-3 rounded-full border-2 ${isWishlisted ? 'border-pink-500 bg-pink-50' : 'border-gray-300 bg-white hover:border-pink-300'} shadow transition-all`}
              >
                <Heart className={`${isWishlisted ? 'fill-pink-600 text-pink-600' : 'text-gray-400'}`} />
              </button>
            </div>
            {/* Add mock rating summary after the Add to Cart/Buy Now section, before the description */}
            <div className="mt-8 mb-6 w-full max-w-md">
              <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Ratings & Reviews</h3>
              <div className="flex items-center gap-4 mb-2">
                <span className="text-4xl font-bold text-yellow-400">4.5</span>
                <StarRating rating={4.5} />
                <span className="text-sm text-gray-500">(12 ratings)</span>
              </div>
              {/* Rating bars with color coding */}
              <div className="space-y-1">
                {[
                  { star: 5, percent: 60, count: 7, color: 'bg-green-500' },
                  { star: 4, percent: 25, count: 3, color: 'bg-yellow-400' },
                  { star: 3, percent: 8, count: 1, color: 'bg-orange-400' },
                  { star: 2, percent: 4, count: 0, color: 'bg-red-300' },
                  { star: 1, percent: 3, count: 1, color: 'bg-red-500' },
                ].map(({ star, percent, count, color }) => (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-xs w-4 text-gray-700 dark:text-gray-300">{star}</span>
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-800 rounded">
                      <div
                        className={`h-2 rounded ${color}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* After the rating summary, add the description, specifications, and reviews directly in the card */}
            <div className="mt-8">
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Description</h3>
              <p className="text-gray-700 dark:text-gray-200 mb-4">{product.description}</p>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Specifications</h3>
              <ul className="text-gray-700 dark:text-gray-200 space-y-2 mb-4">
                {[
                  { label: 'Brand', value: (product as any).brand },
                  { label: 'Product Type', value: (product as any).productType },
                  { label: 'Gender', value: (product as any).gender },
                  { label: 'Fabric', value: (product as any).fabric },
                  { label: 'Sleeve Type', value: (product as any).sleeveType },
                  { label: 'Fit Type', value: (product as any).fitType },
                  { label: 'Pattern', value: (product as any).pattern },
                  { label: 'SKU', value: (product as any).sku },
                  { label: 'Category', value: product.category?.name },
                  { label: 'Subcategory', value: product.subcategory?.name },
                ]
                  .filter(f => f.value)
                  .map(f => (
                    <li key={f.label}><strong>{f.label}:</strong> {f.value}</li>
                  ))}
              </ul>
              <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">Reviews</h3>
              <div className="mb-4">
                <span className="font-semibold text-gray-700 dark:text-gray-200 mr-2">Your Rating:</span>
                <StarRating rating={reviewRating} setRating={setReviewRating} interactive />
              </div>
              <p className="text-gray-700 dark:text-gray-200">No reviews yet.</p>
            </div>
          </div>
        </div>
       
        {/* Related Products Section */}
        <RelatedProducts products={relatedProducts.map(p => ({
          id: p.id,
          name: p.productName,
          price: parseFloat(p.discountPrice || p.price),
          originalPrice: p.discountPrice ? parseFloat(p.price) : undefined,
          image: p.images && p.images.length > 0 ? getImageUrl(p.images[0].imagePath) : '/placeholder.jpg',
          rating: 4.5,
          isNew: new Date(p.createdAt) > new Date(Date.now() - 30 * 86400 * 1000),
          isOnSale: !!p.discountPrice,
          productId: p.id
        }))} />
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetail;
