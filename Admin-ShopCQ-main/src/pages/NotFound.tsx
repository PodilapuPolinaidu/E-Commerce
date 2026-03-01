import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-50 via-white to-pink-100 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center"
      >
        <div className="text-7xl font-extrabold text-pink-500 mb-2 drop-shadow-lg">404</div>
        <div className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</div>
        <div className="text-gray-500 mb-6 text-center max-w-xs">
          Oops! The page you are looking for does not exist or has been moved.<br />
          Try going back to the dashboard.
      </div>
        {/* Optional illustration */}
        <svg width="180" height="120" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-8">
          <ellipse cx="90" cy="100" rx="70" ry="12" fill="#f9a8d4" fillOpacity="0.2" />
          <rect x="60" y="40" width="60" height="40" rx="8" fill="#f472b6" />
          <rect x="75" y="55" width="30" height="10" rx="3" fill="#fff" />
          <circle cx="75" cy="65" r="3" fill="#fff" />
          <circle cx="105" cy="65" r="3" fill="#fff" />
        </svg>
        <Link
          to="/"
          className="mt-2 px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-semibold shadow transition"
        >
          Go to Dashboard
        </Link>
      </motion.div>
    </div>
  );
}
