import React from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../api';
import { User, Users, Baby, ShoppingBag } from 'lucide-react';

const categories = [
  {
    name: 'Clothing',
    image: '/images/men.jpg',
    count: '2,400+ items',
    icon: <User className="inline-block h-5 w-5 mr-2 text-pink-500" />,
    route: '/products/clothing'
  },
  {
    name: 'Accessories',
    image: '/images/accessories.jpg',
    count: '650+ items',
    icon: <ShoppingBag className="inline-block h-5 w-5 mr-2 text-green-500" />,
    route: '/products/accessories'
  },
  {
    name: 'Kids',
    image: '/images/kids.jpg',
    count: '950+ items',
    icon: <Baby className="inline-block h-5 w-5 mr-2 text-yellow-500" />,
    route: '/products/clothing'
  },
  {
    name: 'Women',
    image: '/images/women.jpg',
    count: '1,800+ items',
    icon: <Users className="inline-block h-5 w-5 mr-2 text-blue-500" />,
    route: '/products/clothing'
  }
];

const CategoryGrid = () => {
  return (
    <section className="py-12 sm:py-16 bg-white dark:bg-gray-950 w-full overflow-hidden transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 px-4">
            Shop by Category
          </h2>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-xl sm:max-w-2xl mx-auto px-4">
            Discover our carefully curated collections designed to meet every style need
          </p>
        </div>
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              to={category.route}
              className="group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary card-hover"
              tabIndex={0}
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-lg transition-shadow group-hover:shadow-xl">
                <div className="aspect-square">
                  <img
                    src={getImageUrl(category.image)}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                    onError={e => { e.currentTarget.src = '/placeholder.jpg'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 flex flex-col items-start gap-1">
                  <h3 className="text-lg sm:text-xl font-semibold mb-0 text-white flex items-center drop-shadow">
                    {category.icon}{category.name}
                  </h3>
                  <span className="text-xs text-gray-200 mt-1">
                    {category.count}
                  </span>
                </div>
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300 rounded-2xl"></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
