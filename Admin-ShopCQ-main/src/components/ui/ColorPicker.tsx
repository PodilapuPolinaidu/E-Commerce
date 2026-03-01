import React, { useState, useEffect } from 'react';
import { Check, Palette, X, Search } from 'lucide-react';
import { Badge } from './badge';
import { Input } from './input';
import { apiService, Color } from '@/lib/api';

interface ColorPickerProps {
  selectedColors: string[];
  onColorChange: (colors: string[]) => void;
  multiple?: boolean;
  className?: string;
}

export function ColorPicker({ 
  selectedColors, 
  onColorChange, 
  multiple = true, 
  className = "" 
}: ColorPickerProps) {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchColors();
  }, []);

  const fetchColors = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getColors();
      if (response && Array.isArray(response)) {
        setColors(response);
      } else {
        setColors([]);
      }
    } catch (error) {
      console.error('Error fetching colors:', error);
      setError('Failed to load colors');
      setColors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleColorSelect = (colorName: string) => {
    if (multiple) {
      const newSelectedColors = selectedColors.includes(colorName)
        ? selectedColors.filter(c => c !== colorName)
        : [...selectedColors, colorName];
      onColorChange(newSelectedColors);
    } else {
      onColorChange([colorName]);
    }
  };

  const removeColor = (colorName: string) => {
    const newSelectedColors = selectedColors.filter(c => c !== colorName);
    onColorChange(newSelectedColors);
  };

  // Filter colors based on search term
  const filteredColors = colors.filter(color =>
    color.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (color.description && color.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Function to determine text color based on background color
  const getTextColor = (hexColor: string) => {
    if (!hexColor) return '#000000';
    
    // Remove # if present
    const hex = hexColor.replace('#', '');
    
    // Convert to RGB
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Return black for light colors, white for dark colors
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-pink-600"></div>
          <span className="text-xs text-gray-600">Loading colors...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-3 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <p className="text-xs text-red-600">{error}</p>
        <button 
          onClick={fetchColors}
          className="mt-1 text-xs text-red-700 hover:text-red-800 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-3 w-3" />
        <Input
          placeholder="Search colors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-7 h-8 text-xs border-gray-200 focus:border-pink-400 focus:ring-pink-400"
        />
      </div>

      {/* Color Grid - Pure Color Squares */}
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-16 gap-2">
        {filteredColors.map((color) => {
          const isSelected = selectedColors.includes(color.name);
          
          return (
            <div
              key={color.id}
              onClick={() => handleColorSelect(color.name)}
              className={`
                relative cursor-pointer rounded-md border-2 transition-all duration-200 hover:scale-110 group
                ${isSelected 
                  ? 'border-pink-500 shadow-md shadow-pink-200 ring-1 ring-pink-300' 
                  : 'border-gray-200 hover:border-pink-300 hover:shadow-sm'
                }
              `}
              title={`${color.name}${color.description ? ` - ${color.description}` : ''}`}
            >
              {/* Pure Color Square */}
              <div className="aspect-square rounded-sm overflow-hidden relative">
                <div 
                  className="w-full h-full"
                  style={{ 
                    backgroundColor: color.hexCode || '#000000',
                    backgroundImage: color.hexCode ? 'none' : `linear-gradient(45deg, ${color.name.toLowerCase() === 'white' ? '#ffffff' : '#000000'} 25%, transparent 25%), linear-gradient(-45deg, ${color.name.toLowerCase() === 'white' ? '#ffffff' : '#000000'} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${color.name.toLowerCase() === 'white' ? '#ffffff' : '#000000'} 75%), linear-gradient(-45deg, transparent 75%, ${color.name.toLowerCase() === 'white' ? '#ffffff' : '#000000'} 75%)`,
                    backgroundSize: '4px 4px',
                    backgroundPosition: '0 0, 0 2px, 2px -2px, -2px 0px'
                  }}
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200" />
                
                {/* Selection Checkmark */}
                {isSelected && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-pink-500 text-white rounded-full p-0.5 shadow-sm">
                      <Check className="h-2.5 w-2.5" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* No Results */}
      {filteredColors.length === 0 && searchTerm && (
        <div className="text-center py-4 text-gray-500">
          <Palette className="h-8 w-8 mx-auto mb-1 text-gray-300" />
          <p className="text-xs">No colors found matching "{searchTerm}"</p>
        </div>
      )}

      {/* Selected Colors Display - Compact */}
      {selectedColors.length > 0 && (
        <div className="p-3 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border border-pink-200">
          <div className="flex items-center space-x-2 mb-2">
            <Palette className="h-3 w-3 text-pink-600" />
            <p className="text-xs font-medium text-pink-800">
              Selected ({selectedColors.length})
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedColors.map((colorName) => {
              const colorData = colors.find(c => c.name === colorName);
              return (
                <Badge 
                  key={colorName}
                  variant="secondary"
                  className="flex items-center space-x-1 bg-white border-pink-200 text-pink-800 hover:bg-pink-100 transition-colors shadow-sm text-xs px-2 py-1"
                >
                  <div 
                    className="w-3 h-3 rounded-full border border-gray-300 shadow-sm"
                    style={{ backgroundColor: colorData?.hexCode || '#000000' }}
                  />
                  <span className="text-xs font-medium truncate max-w-16">{colorName}</span>
                  {multiple && (
                    <button
                      type="button"
                      onClick={() => removeColor(colorName)}
                      className="ml-0.5 hover:text-red-600 transition-colors p-0.5 rounded"
                      title="Remove color"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {colors.length === 0 && !loading && !error && (
        <div className="text-center py-4 text-gray-500">
          <Palette className="h-8 w-8 mx-auto mb-1 text-gray-300" />
          <p className="text-xs">No colors available</p>
        </div>
      )}
    </div>
  );
} 