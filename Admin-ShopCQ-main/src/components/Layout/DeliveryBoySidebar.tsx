import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Package,
  User,
  LogOut,
  X,
  Wifi,
  WifiOff,
  Settings,
  MapPin,
  Bell,
  Truck,
  Clock,
  FileText,
  HelpCircle,
  Shield,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { name: 'Dashboard', href: '/delivery-boy/dashboard', icon: Home, badge: null },
  { name: 'Active Deliveries', href: '/delivery-boy/deliveries', icon: Package, badge: '3' },
  { name: 'Order History', href: '/delivery-boy/history', icon: Clock, badge: null },
  { name: 'Reports', href: '/delivery-boy/reports', icon: FileText, badge: null },
  { name: 'Profile', href: '/delivery-boy/profile', icon: User, badge: null },
  { name: 'Settings', href: '/delivery-boy/settings', icon: Settings, badge: null },
  { name: 'Support', href: '/delivery-boy/support', icon: HelpCircle, badge: null },
  { name: 'Earnings', href: '/delivery-boy/earnings', icon: FileText, badge: null },
  { name: 'Driver Safety', href: '/delivery-boy/driver-safety', icon: Shield, badge: null },
  { name: 'Feedback', href: '/delivery-boy/feedback', icon: HelpCircle, badge: null },
  { name: 'Help Center', href: '/delivery-boy/help-center', icon: HelpCircle, badge: null },
];

export function DeliveryBoySidebar({
  sidebarOpen,
  setSidebarOpen,
  isOnline,
  toggleOnlineStatus,
  onLogout,
  deliveryBoy,
  locationForm,
  setLocationForm,
  handleUpdateLocation,
  locationLoading,
}) {
  const location = useLocation();

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {(sidebarOpen || window.innerWidth >= 1024) && (
          <motion.aside
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed lg:fixed lg:top-0 lg:left-0 z-50 w-80 bg-white shadow-2xl h-screen overflow-y-auto flex flex-col border-r border-gray-100"
          >
            {/* Header */}
            <div className="flex items-center justify-center p-4 border-b border-gray-100 bg-gradient-to-r from-pink-50 to-white">
              <Link to="/delivery-boy/dashboard" className="flex items-center justify-center w-full">
                <span className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-300 rounded-full flex items-center justify-center shadow-lg mx-auto">
                  <img src="/images/Qshop.png" alt="Qshop Logo" className="w-10 h-10 object-contain" />
                </span>
              </Link>
              <button
                className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors absolute right-4 top-4"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Compact User Profile Section */}
            <div className="p-4 border-b border-gray-100 bg-white">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-pink-600 rounded-full flex items-center justify-center text-white text-base font-bold shadow-md">
                    {deliveryBoy?.name?.charAt(0) || 'D'}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                    isOnline ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-base">
                    {deliveryBoy?.name || 'Delivery Driver'}
                  </h3>
                  <p className="text-sm text-gray-500">{deliveryBoy?.phoneNumber || ''}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <span className="text-sm text-gray-500">
                      {isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={toggleOnlineStatus}
                className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-base font-medium transition-all duration-200 ${
                  isOnline
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                {isOnline ? 'Online' : 'Go Online'}
              </button>
            </div>

            {/* Compact Status & Location Controls */}
            <div className="p-4 border-b border-gray-100 bg-gray-50">
              <div className="mb-2">
                <label className="block text-base font-medium text-gray-600 mb-1">Status</label>
                <select
                  className="w-full px-2 py-1 border border-gray-200 rounded text-base focus:ring-1 focus:ring-pink-500 focus:border-pink-500 transition-all"
                  value={deliveryBoy?.currentStatus || 'available'}
                  onChange={async (e) => {
                    const newStatus = e.target.value;
                    if (deliveryBoy?.id) {
                      await handleUpdateLocation('status', newStatus);
                    }
                  }}
                >
                  <option value="available">🟢 Available</option>
                  <option value="busy">🟡 Busy</option>
                  <option value="offline">🔴 Offline</option>
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-gray-600 mb-1">Location</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Lat"
                    className="w-full px-2 py-1 border border-gray-200 rounded text-base focus:ring-1 focus:ring-pink-500 focus:border-pink-500 transition-all"
                    value={locationForm.latitude}
                    onChange={(e) => setLocationForm((f) => ({ ...f, latitude: e.target.value }))}
                  />
                  <input
                    type="text"
                    placeholder="Lng"
                    className="w-full px-2 py-1 border border-gray-200 rounded text-base focus:ring-1 focus:ring-pink-500 focus:border-pink-500 transition-all"
                    value={locationForm.longitude}
                    onChange={(e) => setLocationForm((f) => ({ ...f, longitude: e.target.value }))}
                  />
                </div>
                <button
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white py-1 px-2 rounded text-base font-medium transition-all duration-200 flex items-center justify-center gap-1"
                  onClick={() => handleUpdateLocation('location')}
                  disabled={locationLoading}
                >
                  <MapPin className="h-3 w-3" />
                  {locationLoading ? 'Updating...' : 'Update'}
                </button>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="p-3 space-y-1">
              <div className="text-base font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">
                Navigation
              </div>
              {navItems.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-base transition-all duration-200 relative ${
                      isActive
                        ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg'
                        : 'text-gray-700 hover:bg-pink-50 hover:text-pink-600'
                    }`}
                  >
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-pink-600'}`} />
                    <span className="flex-1">{item.name}</span>
                    {item.badge && (
                      <span className={`px-2 py-0.5 text-sm font-medium rounded-full ${
                        isActive 
                          ? 'bg-white/20 text-white' 
                          : 'bg-pink-100 text-pink-600'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Compact Footer */}
            <div className="p-3 border-t border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 mb-2 p-2 bg-white rounded-lg shadow-sm">
                <div className="w-6 h-6 bg-blue-100 rounded-md flex items-center justify-center">
                  <Shield className="h-3 w-3 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-base font-medium text-gray-900">Driver Safety</p>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
 