import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Package, Users, Ticket, ImageIcon, Settings, Clipboard, Calendar, Zap,
  Folder, Menu, Home, ChevronDown, ChevronRight, Plus, List, X, BarChart3,
  ChevronLeft, Palette, Truck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebarCounts } from '@/hooks/useSidebarCounts';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

interface NavigationItem {
  name: string;
  href?: string;
  icon: any;
  badge?: string;
  children?: { name: string; href: string; icon: any; badge?: string; }[];
}

const SidebarItem: React.FC<{ item: NavigationItem; collapsed: boolean }> = ({ item, collapsed }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isActive = item.href && location.pathname === item.href;
  const hasChildren = item.children && item.children.length > 0;
  const hasActiveChild = hasChildren && item.children.some(child => location.pathname === child.href);

  return (
    <div>
      {item.href ? (
        <Link
          to={item.href}
          className={`flex items-center w-full px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 group
            ${isActive
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
              : 'hover:bg-pink-50 text-gray-700 hover:text-pink-600'
            }`}
        >
          <item.icon className={`${collapsed ? 'mx-auto' : 'mr-3'} h-5 w-5 transition-colors`} />
          {!collapsed && (
            <>
              <span className="flex-1">{item.name}</span>
              {item.badge && (
                <Badge variant={isActive ? "secondary" : "default"} className="ml-2 text-xs">
                  {item.badge}
                </Badge>
              )}
            </>
          )}
        </Link>
      ) : (
        <button
          onClick={() => !collapsed && setIsOpen(!isOpen)}
          className={`flex items-center w-full px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200
            ${hasActiveChild
              ? 'bg-pink-50 text-pink-600'
              : 'hover:bg-pink-50 text-gray-700 hover:text-pink-600'
            }`}
        >
          <item.icon className={`${collapsed ? 'mx-auto' : 'mr-3'} h-5 w-5`} />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.name}</span>
              {item.badge && (
                <Badge variant="default" className="mr-2 text-xs">
                  {item.badge}
                </Badge>
              )}
              {hasChildren && (
                isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
              )}
            </>
          )}
        </button>
      )}

      {hasChildren && isOpen && !collapsed && (
        <div className="ml-6 mt-2 space-y-1 animate-slideDown">
          {item.children.map((child) => (
            <Link
              key={child.name}
              to={child.href}
              className={`flex items-center px-3 py-2 text-sm rounded-lg transition-all duration-200
                ${location.pathname === child.href
                  ? 'bg-gradient-to-r from-pink-400 to-purple-500 text-white shadow-md'
                  : 'hover:bg-pink-50 text-gray-600 hover:text-pink-600'
                }`}
            >
              <child.icon className="mr-3 h-4 w-4" />
              <span className="flex-1">{child.name}</span>
              {child.badge && (
                <Badge variant={location.pathname === child.href ? "secondary" : "default"} className="text-xs">
                  {child.badge}
                </Badge>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  sidebarOpen,
  setSidebarOpen,
  collapsed,
  setCollapsed
}) => {
  const {
    formatCount,
    products,
    orders,
    pendingOrders,
    completedOrders,
    users,
    deliveryBoys,
    deliveries,
    categories,
    subCategories,
    coupons,
    banners,
    payments,
    returns,
    exchanges,
    colors,
    fabrics,
    sleeveTypes,
    fitTypes,
    patterns,
    accessoryTypes,
    sizes,
    materials,
    contactEnquiries,
    loading
  } = useSidebarCounts();

  // Generate navigation with dynamic counts
  const navigation: NavigationItem[] = [
    { name: 'Dashboard', href: '/admin', icon: Home, badge: loading ? '...' : formatCount(pendingOrders) },
    {
      name: 'Products', icon: Package, children: [
        { name: 'Add Product', href: '/admin/products/add', icon: Plus },
        { name: 'List Products', href: '/admin/products', icon: List, badge: loading ? '...' : formatCount(products) }
      ]
    },
    {
      name: 'Categories', icon: Folder, children: [
        { name: 'Add Category', href: '/admin/categories/add', icon: Plus },
        { name: 'List Categories', href: '/admin/categories', icon: List, badge: loading ? '...' : formatCount(categories) }
      ]
    },
    {
      name: 'Sub Categories', icon: Folder, children: [
        { name: 'Add Sub Category', href: '/admin/subcategories/add', icon: Plus },
        { name: 'List Sub Categories', href: '/admin/subcategories', icon: List, badge: loading ? '...' : formatCount(subCategories) }
      ]
    },
    { name: 'Orders', href: '/admin/orders', icon: Clipboard, badge: loading ? '...' : formatCount(orders) },
    { name: 'Users', href: '/admin/users', icon: Users, badge: loading ? '...' : formatCount(users) },
    { name: 'Delivery Boys', href: '/admin/delivery-boys', icon: Truck, badge: loading ? '...' : formatCount(deliveryBoys) },
    {
      name: 'Deliveries',
      href: '/admin/deliveries',
      icon: Package,
      badge: loading ? '...' : formatCount(deliveries)
    },
    {
      name: 'Coupons', icon: Ticket, children: [
        { name: 'Add Coupon', href: '/admin/coupons/add', icon: Plus },
        { name: 'List Coupons', href: '/admin/coupons', icon: List, badge: loading ? '...' : formatCount(coupons) }
      ]
    },
    { name: 'Payments', href: '/admin/payments', icon: Zap, badge: loading ? '...' : formatCount(payments) },
    {
      name: 'Banners', icon: ImageIcon, children: [
        { name: 'Add Banner', href: '/admin/banners/add', icon: Plus },
        { name: 'List Banners', href: '/admin/banners', icon: List, badge: loading ? '...' : formatCount(banners) }
      ]
    },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { name: 'Contact/Enquiries', href: '/admin/contact', icon: Clipboard, badge: loading ? '...' : formatCount(contactEnquiries) },
    { name: 'Return Products', href: '/admin/returns', icon: Package, badge: loading ? '...' : formatCount(returns) },
    { name: 'Exchange Products', href: '/admin/exchanges', icon: Package, badge: loading ? '...' : formatCount(exchanges) },
    { name: 'Colors', href: '/admin/colors', icon: Palette, badge: loading ? '...' : formatCount(colors) },
    { name: 'Fabrics', href: '/admin/fabrics', icon: Package, badge: loading ? '...' : formatCount(fabrics) },
    { name: 'Sleeve Types', href: '/admin/sleeve-types', icon: Package, badge: loading ? '...' : formatCount(sleeveTypes) },
    { name: 'Fit Types', href: '/admin/fit-types', icon: Package, badge: loading ? '...' : formatCount(fitTypes) },
    { name: 'Patterns', href: '/admin/patterns', icon: Package, badge: loading ? '...' : formatCount(patterns) },
    { name: 'Accessory Types', href: '/admin/accessory-types', icon: Package, badge: loading ? '...' : formatCount(accessoryTypes) },
    { name: 'Sizes', href: '/admin/sizes', icon: Package, badge: loading ? '...' : formatCount(sizes) },
    { name: 'Materials', href: '/admin/materials', icon: Package, badge: loading ? '...' : formatCount(materials) },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  // Responsive sidebar animation variants
  const sidebarVariants = {
    hidden: { x: '-100%' },
    visible: { x: 0 },
    exit: { x: '-100%' },
  };

  return (
    <>
      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={sidebarVariants}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 left-0 z-[1000] w-64 bg-gradient-to-b from-pink-100 to-white shadow-2xl rounded-r-2xl border-r border-pink-200 flex flex-col"
          >
            <div className="flex items-center justify-center p-4 border-b border-pink-200 bg-pink-50 rounded-tr-2xl">
              <Link to="/admin" className="flex items-center justify-center w-full">
                <img src="/images/Qshop.png" alt="Qshop Logo" className="h-12 w-12 object-contain mx-auto" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="text-pink-400 hover:text-pink-600"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2 scrollbar-none">
              {navigation.map((item) => (
                <SidebarItem key={item.name} item={item} collapsed={false} />
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className={`hidden lg:flex lg:flex-col bg-white border-r border-pink-200 shadow-xl transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'
        } fixed left-0 z-20 top-0 h-screen`}>
        <div className="flex items-center justify-center h-16 border-b border-pink-200 bg-white px-3 gap-2">
          <Link to="/admin" className="flex items-center justify-center w-full h-full">
            <img src="/images/Qshop.png" alt="Qshop Logo" className="h-12 w-12 object-contain mx-auto" />
          </Link>
          {/* Collapse/Expand Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="text-pink-400 hover:text-pink-600 flex items-center justify-center h-10 w-10"
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2 scrollbar-none">
          {navigation.map((item) => (
            <SidebarItem key={item.name} item={item} collapsed={collapsed} />
          ))}
        </div>
      </div>
    </>
  );
};