
import React from 'react';

const PromoBanner = () => {
  return (
    <div className="bg-gradient-to-r from-pink-500 to-pink-600 text-white py-3 px-4 w-full overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center text-center">
          <div className="flex items-center space-x-2">
            <span className="text-sm sm:text-base font-medium">
              Premium picks, now with a sweet little bonus
            </span>
            <span className="hidden sm:inline text-sm opacity-90">
              • Extra savings on bestseller fits!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoBanner;
