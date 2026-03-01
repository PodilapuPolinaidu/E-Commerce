import React from 'react';
import { Menu, Bell, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

export function DeliveryBoyHeader({ setSidebarOpen, deliveryBoy, onLogout }) {
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-30 bg-white border-b border-pink-200 shadow-md rounded-tr-2xl rounded-tl-2xl transition-all"
    >
      <div className="flex items-center justify-between px-4 py-3 gap-2">
        {/* Hamburger for mobile */}
        <button
          className="lg:hidden text-pink-500 hover:text-pink-600"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
        {/* Welcome */}
        <div className="font-semibold text-lg text-gray-800">
          Hello, {deliveryBoy?.name || 'Delivery Boy'} 👋
        </div>
        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <button className="relative text-pink-500 hover:text-pink-600">
            <Bell className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full px-1.5 py-0.5 shadow">3</span>
          </button>
          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="flex items-center gap-1 border border-pink-500 text-pink-600 hover:bg-pink-50 font-medium px-3 py-1.5 rounded-lg text-base transition"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </div>
    </motion.header>
  );
} 