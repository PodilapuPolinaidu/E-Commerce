import React from 'react';
import Navbar from '../components/Navbar';
import PromoBanner from '../components/PromoBanner';
import CategoryCarousel from '../components/CategoryCarousel';
import ScrollingBanners from '../components/ScrollingBanners';
import Hero from '../components/Hero';
import CategoryGrid from '../components/CategoryGrid';
import ProductSection from '../components/ProductSection';
import Newsletter from '../components/Newsletter';
import Footer from '../components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen bg-white w-full overflow-x-hidden">
      <Navbar />
      {/* <PromoBanner /> */}
      <CategoryCarousel />
      <ScrollingBanners />
      <Hero />
      <CategoryGrid />
      <ProductSection 
        title="Trending Now" 
        subtitle="Discover the latest fashion trends that everyone's talking about"
        type="trending"
      />
      <ProductSection 
        title="New Arrivals" 
        subtitle="Fresh styles just added to our collection"
        type="new-arrivals"
      />
      <Newsletter />
      <Footer />
    </div>
  );
};

export default Index;
