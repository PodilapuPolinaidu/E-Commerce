import React from 'react';
import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

import AboutUs from '@/pages/AboutUs';

const Footer = () => {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-white dark:text-gray-300 w-full overflow-hidden border-t-4 border-primary/40 shadow-inner transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" aria-label="Home">
              <img src="/images/Qshop_.png" alt="Logo" className="h-20 w-auto" />
            </Link>
            <p className="text-gray-400 text-sm mt-3 mb-4">
              Discover timeless fashion that expresses your unique style. 
              Quality clothing for every occasion.
            </p>
            <div className="flex space-x-4 mt-2">
              <a href="#" className="text-gray-400 hover:text-primary transition-colors rounded-full p-2 bg-white/5 hover:bg-primary/10" aria-label="Facebook">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary transition-colors rounded-full p-2 bg-white/5 hover:bg-primary/10" aria-label="Instagram">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-primary">Quick Links</h4>
            <div className="space-y-2">
              <a href="/about" className="block text-gray-400 hover:text-white transition-colors">About Us</a>
              <a href="/contact" className="block text-gray-400 hover:text-white transition-colors">Contact</a>
              <a href="#" className="block text-gray-400 hover:text-white transition-colors">Size Guide</a>
              <a href="#" className="block text-gray-400 hover:text-white transition-colors">Shipping Info</a>
              <a href="#" className="block text-gray-400 hover:text-white transition-colors">Returns</a>
            </div>
          </div>
          {/* Customer Service */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-primary">Customer Service</h4>
            <div className="space-y-2">
              <a href="#" className="block text-gray-400 hover:text-white transition-colors">FAQ</a>
              <a href="#" className="block text-gray-400 hover:text-white transition-colors">Track Order</a>
              <a href="#" className="block text-gray-400 hover:text-white transition-colors">Return Policy</a>
              <a href="/privacy" className="block text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              <a href="/terms" className="block text-gray-400 hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-primary">Get in Touch</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-gray-400 text-sm">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-primary" />
                <span className="text-gray-400 text-sm">hello@monowear.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-gray-400 text-sm">123 Fashion St, Style City</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 dark:border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © 2025 CamelQ Software Solutions. All rights reserved. Made with <span className="text-primary">♥</span> for fashion lovers.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
 