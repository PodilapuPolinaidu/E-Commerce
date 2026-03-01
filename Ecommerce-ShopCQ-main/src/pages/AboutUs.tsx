import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { CartProvider } from '../contexts/CartContext';
import { cmsAPI, AboutUsPage } from '../api';
import { motion } from 'framer-motion';

const AboutUs = () => {
  const [about, setAbout] = useState<AboutUsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cmsAPI
      .getAboutUs()
      .then((data) => {
        setAbout(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load About Us page.');
        setLoading(false);
      });
  }, []);

  return (
    <CartProvider>
      <div className="min-h-screen bg-gradient-to-b from-white to-slate-100">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {loading && (
            <div className="text-center py-20 text-gray-500 text-lg font-medium animate-pulse">
              Loading About Us...
            </div>
          )}
          {error && (
            <div className="text-center py-20 text-red-500 font-semibold">
              {error}
            </div>
          )}
          {about && (
            <>
              {/* Header */}
              <div className="text-center mb-16">
                <h1 className="text-5xl font-bold text-gray-900 tracking-tight mb-4">
                  {about.title}
                </h1>
                {about.excerpt && (
                  <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                    {about.excerpt}
                  </p>
                )}
              </div>

              {/* Main Content Section */}
              <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                {/* Image with Border & Animation */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="w-full lg:w-1/2"
                >
                  <div className="border-[3px] border-pink-500 rounded-tl-4xl rounded-tr-3xl rounded-bl-3xl rounded-br-4xl overflow-hidden shadow-lg">
                    <img
                      src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"
                      alt="About Us"
                      className="w-full h-[400px] object-cover"
                    />
                  </div>
                </motion.div>

                {/* Text Content with Animation */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="w-full lg:w-1/2"
                >
                  <div
                    className="border border-gray-100 rounded-xl p-6 prose max-w-none text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: about.content }}
                  />
                </motion.div>
              </div>
            </>
          )}
        </div>
        <Footer />
      </div>
    </CartProvider>
  );
};

export default AboutUs;
