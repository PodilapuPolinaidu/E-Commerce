import React, { useEffect, useState } from 'react';
import { bannersAPI } from '../api';

interface Banner {
  id: number;
  title: string;
  description?: string;
  subtitle?: string;
  imageUrl: string;
  link?: string;
  linkUrl?: string;
  buttonText?: string;
  buttonColor?: string;
}

// Static banner data as fallback
const staticBanners: Banner[] = [
  {
    id: 1,
    title: "Summer Sale",
    description: "Discover amazing deals",
    imageUrl: "/images/b1.jpg"
  },
  {
    id: 2,
    title: "New Collection",
    description: "Discover amazing deals",
    imageUrl: "/images/b2.jpg"
  },
  {
    id: 3,
    title: "Free Shipping",
    description: "Discover amazing deals",
    imageUrl: "/images/b3.jpg"
  }
];

const FullImageCarousel = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        console.log('🔄 Fetching banners...');
        const data = await bannersAPI.getAll();
        console.log('📦 Banners data:', data);
        if (Array.isArray(data) && data.length > 0) {
          console.log(`✅ Loaded ${data.length} banners from API`);
          setBanners(data);
        } else {
          console.log('📦 No banners from API, using static banners');
          setBanners(staticBanners);
        }
      } catch (error) {
        console.error('❌ Failed to load banners, using static data:', error);
        setBanners(staticBanners);
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length === 0) return;
    const slideInterval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 4000);
    return () => clearInterval(slideInterval);
  }, [banners]);

  if (banners.length === 0) {
    return (
      <div className="w-screen h-[250px] sm:h-[350px] md:h-[400px] bg-gradient-to-r from-pink-100 to-rose-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Lavender</h2>
          <p className="text-gray-600">Discover your perfect style</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-[250px] sm:h-[350px] md:h-[400px] overflow-hidden relative">
      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className={`absolute top-0 left-0 w-screen h-full transition-opacity duration-1000 cursor-pointer ${
            currentIndex === index ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
          onClick={(e) => {
            e.stopPropagation();
            if (banner.linkUrl) {
              window.location.href = banner.linkUrl;
            } else if (banner.link) {
              window.location.href = banner.link;
            }
          }}
        >
          <img
            src={banner.imageUrl}
            alt={banner.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/fallback.jpg';
            }}
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-center">
            <button
              className="px-8 py-3 rounded-lg text-lg font-semibold transition-colors shadow-lg text-white"
              style={{
                backgroundColor: banner.buttonColor || '#db2777',
              }}
              onClick={(e) => {
                e.stopPropagation();
                const url = banner.linkUrl || banner.link;
                if (url) {
                  window.location.href = url;
                }
              }}
            >
              {banner.buttonText || 'Explore Now'}
            </button>
          </div>
        </div>
      ))}
      {/* Navigation dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                currentIndex === index ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FullImageCarousel;
