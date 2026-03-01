import React from 'react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <div className="relative bg-gradient-to-r from-primary/10 to-white dark:from-gray-900 dark:to-gray-950 overflow-hidden w-full transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center min-h-[400px] sm:min-h-[500px] lg:min-h-[600px] py-8 sm:py-12">

          {/* Text Content */}
          <div className="flex-1 text-center lg:text-left lg:pr-12 mb-12 lg:mb-0 w-full animate-fade-in-down">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 leading-tight transition-opacity duration-1000">
              Discover Your
            </h1>
            <div className="mb-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-primary dark:text-primary">
              Perfect Style
            </div>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6 sm:mb-8 max-w-xl lg:max-w-2xl mx-auto lg:mx-0 px-4 sm:px-0 animate-fade-in-up delay-100">
              Explore our curated collection of premium clothing that combines comfort,
              style, and affordability. Find pieces that express your unique personality.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start px-4 sm:px-0 animate-fade-in-up delay-200">
              <Link to="/products" aria-label="Shop Collection">
                <button className="bg-primary text-white text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto rounded-lg font-semibold shadow-lg hover:bg-primary/90 hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/40">
                  Shop Collection
                </button>
              </Link>
              <Link to="/products" aria-label="View Lookbook">
                <button className="bg-white text-primary border border-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto rounded-lg font-semibold shadow hover:bg-primary/10 hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/40 dark:bg-gray-900 dark:text-white dark:border-white dark:hover:bg-gray-800">
                  View Lookbook
                </button>
              </Link>
            </div>
          </div>

          {/* Hero Image with Blob + Fade-Up */}
          <div className="flex-1 w-full max-w-md lg:max-w-none mx-auto relative">
            <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[500px] animate-float">
              <img
                src="/images/heroq.jpg"
                alt="Fashion Model"
                className="w-full h-full object-cover transition-transform duration-700 shadow-xl rounded-2xl"
                style={{
                  clipPath: 'url(#heroBlob)',
                  WebkitClipPath: 'url(#heroBlob)',
                }}
              />
              <svg className="hidden">
                <clipPath id="heroBlob" clipPathUnits="objectBoundingBox">
                  <path d="M0.837,0.587 C0.823,0.731,0.645,0.952,0.468,0.961 C0.291,0.971,0.131,0.758,0.054,0.585 C-0.023,0.411,-0.016,0.287,0.077,0.145 C0.17,0.004,0.408,-0.097,0.578,0.015 C0.748,0.128,0.852,0.443,0.837,0.587 Z" />
                </clipPath>
              </svg>

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent dark:from-gray-900/40"></div>
            </div>
          </div>

        </div>
      </div>

      {/* Decorative Floating Circles */}
      <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/3 opacity-40 animate-float" />
      <div className="absolute bottom-0 left-0 w-20 h-20 sm:w-28 sm:h-28 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/3 opacity-30 animate-bounce-slow" />
    </div>
  );
};

export default Hero;
