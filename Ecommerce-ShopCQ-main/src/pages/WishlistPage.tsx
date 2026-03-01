import React from 'react';
import { useWishlist } from '../contexts/WishlistContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';

const WishlistPage = () => {
 const { state, dispatch } = useWishlist();
const wishlist = state.items;


  const clearWishlist = () => {
    dispatch({ type: 'CLEAR_WISHLIST' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">My Wishlist</h1>
        {wishlist.length === 0 ? (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <img 
                src="/images/nodata.jpg" 
                alt="Empty wishlist" 
                className="w-full max-w-xs mx-auto mb-6 rounded-lg shadow-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">
                Your wishlist is empty
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start adding products to your wishlist to save them for later!
              </p>
              <Link to="/products" className="inline-flex items-center gap-2 bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-medium">
                Start Shopping
              </Link>
            </div>
          </div>
        ) : (
          <>
            <button onClick={clearWishlist} className="text-red-500 mb-4 hover:underline">
              Clear All
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map(product => (
                <ProductCard 
                  key={product.id} 
                  {...product} 
                  productId={product.productId ? parseInt(product.productId) : undefined}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default WishlistPage;
