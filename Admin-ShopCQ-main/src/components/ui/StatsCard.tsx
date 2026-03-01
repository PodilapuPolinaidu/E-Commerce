import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'increase' | 'decrease';
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red';
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  change,
  changeType,
  color = 'blue'
}) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(236,72,153,0.15)' }}
      className="bg-white/90 backdrop-blur-lg overflow-hidden shadow-2xl rounded-2xl border border-pink-200 hover:shadow-pink-200/60 transition-all duration-300"
    >
      <div className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-pink-500 uppercase tracking-widest mb-1">{title}</p>
            <p className="text-4xl font-extrabold text-gray-900 mt-1 mb-1 animate-fadeIn leading-tight" style={{letterSpacing: '-0.02em'}}>{value}</p>
            {change && (
              <div className="flex items-center mt-2 animate-slideUp">
                {changeType === 'increase' ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={`text-sm font-medium ${
                  changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {change}
                </span>
                <span className="text-xs text-gray-400 ml-2">from last month</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className={`h-1 bg-gradient-to-r ${colorClasses[color]} opacity-30`}></div>
    </motion.div>
  );
}