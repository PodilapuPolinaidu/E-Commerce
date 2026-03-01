import React from 'react';
import { Link } from 'react-router-dom';

const SimpleBanner = () => {
  return (
    <div className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center space-x-4">
          <div className="flex-1 text-center">
            <h2 className="text-lg font-bold">🎉 Summer Sale - Up to 70% Off!</h2>
            <p className="text-sm opacity-90">Limited time offer on selected items</p>
          </div>
          <Link 
            to="/products" 
            className="bg-white text-pink-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Shop Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SimpleBanner; 