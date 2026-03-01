import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI, SubCategory } from '../api';

const categories = [
  { name: 'DRESSES', icon: '👗', bgColor: 'bg-pink-100 dark:bg-pink-900' },
  { name: 'SHIRTS', icon: '👔', bgColor: 'bg-blue-100 dark:bg-blue-900' },
  { name: 'SAREES', icon: '🥻', bgColor: 'bg-yellow-100 dark:bg-yellow-900' },
  { name: 'WATCHES', icon: '⌚', bgColor: 'bg-purple-100 dark:bg-purple-900' },
  { name: 'FROCKS', icon: '👚', bgColor: 'bg-pink-100 dark:bg-pink-900' },
  { name: 'T-SHIRTS', icon: '👘', bgColor: 'bg-green-100 dark:bg-green-900' },
  { name: 'BOTTOMS', icon: '👖', bgColor: 'bg-indigo-100 dark:bg-indigo-900' },
  { name: 'SHOES', icon: '👠', bgColor: 'bg-orange-100 dark:bg-orange-900' },
  { name: 'BAGS', icon: '👜', bgColor: 'bg-cyan-100 dark:bg-cyan-900' },
  { name: 'JEWELRY', icon: '💍', bgColor: 'bg-amber-100 dark:bg-amber-900' },
];

const CategoryCarousel = () => {
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);

  useEffect(() => {
    let isMounted = true;
    productsAPI.getSubCategories()
      .then(data => { if (isMounted) setSubCategories(data); })
      .catch(err => {
        console.error('Failed to fetch subcategories:', err);
        if (isMounted) setSubCategories([]);
      });
    return () => { isMounted = false; };
  }, []);

  // Helper to find subcategory by name (case-insensitive, ignoring spaces/punctuation)
  const getSubcategoryRoute = (catName: string) => {
    const normalize = (str: string) => str.replace(/[^a-z0-9]/gi, '').toLowerCase();
    if (normalize(catName) === 'dresses') {
      // Special case: always link to women's dresses if it exists
      const womensDresses = subCategories.find(s => normalize(s.name) === 'womensdresses');
      if (womensDresses) return `/products?subcategoryId=${womensDresses.id}`;
    }
    if (normalize(catName) === 'frocks') {
      // Special case: always link to 'frocks' subcategory if it exists
      const frocks = subCategories.find(s => normalize(s.name) === 'frocks');
      if (frocks) return `/products?subcategoryId=${frocks.id}`;
    }
    if (normalize(catName) === 'jewelry' || normalize(catName) === 'jewellery') {
      // Special case: match both 'jewelry' and 'jewellery' spellings in subcategories
      const jewelrySub = subCategories.find(s => {
        const n = normalize(s.name);
        return n === 'jewelry' || n === 'jewellery';
      });
      if (jewelrySub) return `/products?subcategoryId=${jewelrySub.id}`;
    }
    const sub = subCategories.find(
      s => normalize(s.name) === normalize(catName)
    );
    return sub ? `/products?subcategoryId=${sub.id}` : '/products';
  };

  return (
    <div className="bg-white dark:bg-gray-900 py-4 px-4 w-full border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-center overflow-x-auto scrollbar-hide space-x-6 pb-2">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={getSubcategoryRoute(category.name)}
              className="flex flex-col items-center min-w-[80px] cursor-pointer group"
            >
              <div className={`w-16 h-16 ${category.bgColor} rounded-full flex items-center justify-center mb-2 group-hover:scale-105 transition-transform duration-200 shadow-sm`}>
                <span className="text-2xl">{category.icon}</span>
              </div>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-200 text-center leading-tight">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryCarousel;