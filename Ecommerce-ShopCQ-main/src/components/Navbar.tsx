import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, Heart, ChevronDown, LogOut, Moon, Sun } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useWishlist } from '../contexts/WishlistContext';
import { productsAPI, Category, SubCategory } from '../api';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './ui/navigation-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

import { Button } from './ui/button';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, clearCart, loadCart } = useCart();
  const { state: wishlistState, clearWishlist, loadWishlist } = useWishlist();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<number | null>(null);
  // Remove selectedCategoryId and selectedSubcategoryId state

  const [dark, setDark] = useState(() =>
    typeof window !== 'undefined'
      ? localStorage.getItem('theme') === 'dark' || document.documentElement.classList.contains('dark')
      : false
  );

  const createSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  useEffect(() => {
    const fetchNavData = async () => {
      try {
        setLoading(true);
        const [categoriesData, subCategoriesData] = await Promise.all([
          productsAPI.getCategories(),
          productsAPI.getSubCategories(),
        ]);

        console.log('Categories data:', categoriesData);
        console.log('Subcategories data:', subCategoriesData);

        const activeCategories = categoriesData.filter(cat => cat.isActive);
        const activeSubCategories = subCategoriesData.filter(sub => sub.isActive && sub.category.isActive);

        setCategories(activeCategories);
        setSubCategories(activeSubCategories);


      } catch (err) {
        console.error('Error loading navigation:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNavData();
  }, [location.search]); // Re-run when URL search params change

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const getSubCategoriesForCategory = (categoryId: number) =>
    subCategories.filter((sub) => sub.category.id === categoryId);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  // Remove useEffect for resetting subcategory

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const handleLogout = async () => {
    logout();
    navigate('/');
  };



  const GENDERS = ['WOMEN', 'MEN', 'KIDS', 'UNISEX'];
  const [activeGender, setActiveGender] = useState<string>(GENDERS[0]);

  const renderDesktopDropdown = (category: Category) => (
    <NavigationMenuItem key={category.id}>
      <NavigationMenuTrigger className="text-gray-800 dark:text-white hover:text-pink-600 px-4 py-2 text-base font-semibold transition-colors rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500">
        {category.name}
      </NavigationMenuTrigger>
      <NavigationMenuContent>
        <div className="flex w-full min-w-[320px] max-w-[500px] min-h-[200px] p-4 bg-white dark:bg-black border border-gray-200 dark:border-gray-800 shadow-2xl rounded-xl transition-all duration-200">
          {/* Gender List */}
          <div className="flex flex-col min-w-[120px] border-r border-gray-200 dark:border-gray-800 pr-4">
            <button
              key="all-categories"
              className={`py-2 px-4 text-left rounded-lg mb-1 transition-colors duration-150 font-medium tracking-wide bg-transparent text-gray-700 dark:text-gray-200 hover:bg-pink-50 dark:hover:bg-gray-900 hover:text-pink-600`}
              onClick={() => {
                const queryParams = new URLSearchParams();
                queryParams.append('categoryId', category.id.toString());
                navigate(`/products?${queryParams.toString()}`);
              }}
            >
              All Categories
            </button>
            {GENDERS.map(gender => (
              <button
                key={gender}
                className={`py-2 px-4 text-left rounded-lg mb-1 transition-colors duration-150 font-medium tracking-wide
                ${activeGender === gender ? 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300 shadow' : 'bg-transparent text-gray-700 dark:text-gray-200 hover:bg-pink-50 dark:hover:bg-gray-900 hover:text-pink-600'}`}
                onMouseEnter={() => setActiveGender(gender)}
                onClick={() => {
                  const queryParams = new URLSearchParams();
                  queryParams.append('categoryId', category.id.toString());
                  queryParams.append('gender', gender);
                  navigate(`/products?${queryParams.toString()}`);
                }}
              >
                {gender.charAt(0) + gender.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          {/* Subcategory List */}
          <div className="flex flex-col min-w-[180px] pl-4">
            {subCategories
              .filter(sub => sub.category.id === category.id && sub.gender === activeGender)
              .map(subcategory => (
                <button
                  key={subcategory.id}
                  className="py-2 px-4 text-left rounded-lg mb-1 bg-transparent text-gray-600 dark:text-gray-300 hover:bg-pink-50 dark:hover:bg-pink-900 hover:text-pink-700 transition-colors duration-150"
                  onClick={() => {
                    const queryParams = new URLSearchParams();
                    queryParams.append('categoryId', category.id.toString());
                    queryParams.append('subcategoryId', subcategory.id.toString());
                    queryParams.append('gender', activeGender);
                    navigate(`/products?${queryParams.toString()}`);
                  }}
                >
                  {subcategory.name}
                </button>
              ))}
          </div>
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );

  const renderMobileDropdown = (category: Category) => {
    const categorySubcategories = getSubCategoriesForCategory(category.id);
    const hasSubcategories = categorySubcategories.length > 0;
    const isExpanded = expandedCategory === category.id;

    return (
      <div key={category.id} className="mb-3">
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => {
              const queryParams = new URLSearchParams();
              queryParams.append('categoryId', category.id.toString());
              navigate(`/products?${queryParams.toString()}`);
              setIsMenuOpen(false);
            }}
            className="text-gray-800 dark:text-white hover:text-pink-600 block text-base font-semibold flex-1 text-left transition-colors duration-150"
          >
            {category.name}
          </button>
          {hasSubcategories && (
            <button
              className="ml-3 p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-900 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all duration-150"
              aria-label={isExpanded ? `Collapse ${category.name}` : `Expand ${category.name}`}
              onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
            >
              <ChevronDown className={`h-5 w-5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
        {hasSubcategories && isExpanded && (
          <div className="mt-2 ml-4 space-y-2 transition-all duration-200">
            {categorySubcategories.map((subcategory) => {
              return (
                <button
                  key={subcategory.id}
                  onClick={() => {
                    const queryParams = new URLSearchParams();
                    queryParams.append('categoryId', category.id.toString());
                    queryParams.append('subcategoryId', subcategory.id.toString());
                    navigate(`/products?${queryParams.toString()}`);
                    setIsMenuOpen(false);
                  }}
                  className="text-gray-600 dark:text-gray-300 hover:text-pink-700 hover:bg-pink-50 dark:hover:bg-pink-900 block px-4 py-2 text-sm rounded-lg w-full text-left transition-colors duration-150 font-medium"
                >
                  {subcategory.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white dark:bg-gray-900 shadow-md border-b border-primary/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img src="/images/Qshop_.png" alt="Logo" className="h-20 w-auto" />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:block">
            {loading ? (
              <div className="flex items-center space-x-4">
                <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
                <div className="animate-pulse bg-gray-200 h-8 w-16 rounded"></div>
              </div>
            ) : (
              <NavigationMenu>
                <NavigationMenuList className="space-x-2">
                  {categories.map(renderDesktopDropdown)}
                </NavigationMenuList>
              </NavigationMenu>
            )}
          </div>



          {/* Search */}
          <div className="hidden md:block flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} aria-label="Search products">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full pl-10 pr-4 py-2 border border-input rounded-lg focus:ring-2 focus:ring-primary/40 focus:border-primary/40 dark:bg-gray-800 dark:text-white transition-colors"
                  aria-label="Search for products"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-300" />
              </div>
            </form>
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4">
            {/* Dark mode toggle */}
            <button
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-full hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
              onClick={() => setDark((d) => !d)}
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link to="/wishlist" className="p-2 text-gray-700 dark:text-white hover:text-primary relative" aria-label="Wishlist">
              <Heart className="h-6 w-6" />
              {wishlistState.items.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlistState.items.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className="p-2 text-gray-700 dark:text-white hover:text-primary relative" aria-label="Cart">
              <ShoppingCart className="h-6 w-6" />
              {state.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {state.itemCount}
                </span>
              )}
            </Link>
            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-2 text-gray-700 dark:text-white hover:text-primary">
                    <User className="h-6 w-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-3 py-2 border-b">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="outline" className="px-4 py-2 text-primary border-primary hover:bg-primary hover:text-white transition-colors" onClick={() => navigate('/login')}>
                <User className="h-5 w-5 mr-2" /> Login
              </Button>
            )}
            {/* Hamburger for mobile */}
            <button
              className="md:hidden p-2 text-gray-700 dark:text-white hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary rounded"
              aria-label="Open menu"
              onClick={toggleMenu}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Menu Slide-in */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        aria-hidden={!isMenuOpen}
        onClick={toggleMenu}
      />
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
        aria-label="Mobile menu"
        tabIndex={-1}
        role="dialog"
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="flex-shrink-0" onClick={toggleMenu}>
              <img src="/images/Qshop_.png" alt="Logo" className="h-20 w-auto" />
            </Link>
            <button className="p-2 text-gray-700 dark:text-white hover:text-primary focus:outline-none" onClick={toggleMenu} aria-label="Close menu">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto">
            {categories.map(renderMobileDropdown)}
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            <Link to="/wishlist" className="flex items-center gap-2 text-gray-700 dark:text-white hover:text-primary" onClick={toggleMenu}>
              <Heart className="h-5 w-5" /> Wishlist
              {wishlistState.items.length > 0 && (
                <span className="ml-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlistState.items.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className="flex items-center gap-2 text-gray-700 dark:text-white hover:text-primary" onClick={toggleMenu}>
              <ShoppingCart className="h-5 w-5" /> Cart
              {state.itemCount > 0 && (
                <span className="ml-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {state.itemCount}
                </span>
              )}
            </Link>
            {user ? (
              <button className="flex items-center gap-2 text-red-600 hover:underline mt-2" onClick={() => { handleLogout(); toggleMenu(); }}>
                <LogOut className="h-5 w-5" /> Logout
              </button>
            ) : (
              <Button variant="outline" className="mt-2 text-primary border-primary hover:bg-primary hover:text-white transition-colors" onClick={() => { navigate('/login'); toggleMenu(); }}>
                <User className="h-5 w-5 mr-2" /> Login
              </Button>
            )}
          </div>
        </div>
      </aside>
    </nav>
  );
};

export default Navbar;
