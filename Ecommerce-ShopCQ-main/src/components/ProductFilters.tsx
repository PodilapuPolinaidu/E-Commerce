import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Slider } from './ui/slider';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { toast } from 'sonner';
import { 
  Filter, X, ChevronDown, ChevronUp, Loader2, 
  Sparkles, FilterX, Save, Bookmark, RefreshCw, Eye, EyeOff
} from 'lucide-react';
import { backendDataAPI, productsAPI, Color, Fabric, AccessoryType, Size, FitType, SleeveType, Pattern, Category, Product } from '../api';

interface ProductFiltersProps {
  sortBy: string;
  setSortBy: (value: string) => void;
  priceRange: number[];
  setPriceRange: (range: number[]) => void;
  selectedCategory?: string;
  selectedSubcategory?: string;
  selectedFilters: Record<string, any>;
  setSelectedFilters: (filters: Record<string, any>) => void;
  onFiltersChange?: (filters: Record<string, any>) => void;
  onProductsLoad?: (products: Product[], totalCount: number) => void;
  loading?: boolean;
  setLoading?: (loading: boolean) => void;
}

interface FilterOptions {
  colors: Color[];
  fabrics: Fabric[];
  accessoryTypes: AccessoryType[];
  sizes: Size[];
  fitTypes: FitType[];
  sleeveTypes: SleeveType[];
  patterns: Pattern[];
  categories: Category[];
  loading: boolean;
  error: string | null;
}

interface FilterState {
  categoryId: number | null;
  subcategoryId: number | null;
  minPrice: string;
  maxPrice: string;
  gender: string;
  sizeIds: number[];
  colorIds: number[];
  sleeveTypeId: number | null;
  fitTypeId: number | null;
  patternId: number | null;
  fabricId: number | null;
  accessoryType: string;
  material: string;
  brand: string;
  isFeatured: boolean;
  search: string;
  productType: string;
  inStock: boolean;
  warrantyPeriod: string;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({
  sortBy,
  setSortBy,
  priceRange,
  setPriceRange,
  selectedCategory = 'all',
  selectedSubcategory,
  selectedFilters,
  setSelectedFilters,
  onFiltersChange,
  onProductsLoad,
  loading = false,
  setLoading
}) => {
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    colors: [],
    fabrics: [],
    accessoryTypes: [],
    sizes: [],
    fitTypes: [],
    sleeveTypes: [],
    patterns: [],
    categories: [],
    loading: true,
    error: null
  });

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    sort: true,
    price: true,
    gender: true,
    sizes: true,
    colors: true,
    fabrics: true,
    brands: true,
    clothing: true,
    accessories: false,
    featured: true,
    'dynamic-categories': true
  });

  // Track active filters for display
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  
  const [savedFilters, setSavedFilters] = useState<Record<string, any>>({});
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  
  // Dynamic subcategory filtering
  const [availableSubcategories, setAvailableSubcategories] = useState<any[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);

  const [allSubcategories, setAllSubcategories] = useState([]);

  // Fetch all subcategories on mount
  useEffect(() => {
    productsAPI.getSubCategories().then((subs) => {
      setAllSubcategories(subs);
    });
  }, []);

  // Filter subcategories by selected category and gender
  useEffect(() => {
    if (selectedFilters.categoryId) {
      setSubcategories(
        allSubcategories.filter(
          (sub) =>
            sub.categoryId === selectedFilters.categoryId &&
            (!selectedFilters.gender || sub.gender === selectedFilters.gender)
        )
      );
    } else {
      setSubcategories(
        !selectedFilters.gender
          ? allSubcategories
          : allSubcategories.filter((sub) => sub.gender === selectedFilters.gender)
      );
    }
  }, [selectedFilters.categoryId, selectedFilters.gender, allSubcategories]);

  // Reset subcategoryId if the selected subcategory is not valid for the new gender
  useEffect(() => {
    if (
      selectedFilters.subcategoryId &&
      subcategories.length > 0 &&
      !subcategories.some((sub) => sub.id === selectedFilters.subcategoryId)
    ) {
      setSelectedFilters((prev) => ({
        ...prev,
        subcategoryId: null,
      }));
    }
  }, [subcategories, selectedFilters.subcategoryId]);

  // Update active filters display
  const updateActiveFilters = useCallback((filters: Record<string, any>) => {
    const active: Record<string, any> = {};
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '' && (Array.isArray(value) ? value.length > 0 : true)) {
        active[key] = value;
      }
    });
    
    setActiveFilters(active);
  }, []);

  // Update URL with current filters
  const updateURL = useCallback((filters: Record<string, any>) => {
    const urlParams = new URLSearchParams();
    
    // Map frontend filter names to backend field names for URL
    const urlFieldMapping: Record<string, string> = {
      categoryId: 'categoryId',
      subcategoryId: 'subcategoryId', // Backend expects lowercase 'c'
      gender: 'gender',
      sizeIds: 'sizeIds',
      colorIds: 'colorIds',
      sleeveTypeId: 'sleeveTypeId',
      fitTypeId: 'fitTypeId',
      patternId: 'patternId',
      fabricId: 'fabricId',
      accessoryType: 'accessoryType',
      material: 'material',
      brand: 'brand',
      isFeatured: 'isFeatured',
      minPrice: 'minPrice',
      maxPrice: 'maxPrice',
      search: 'search',
      productType: 'productType',
      warrantyPeriod: 'warrantyPeriod'
    };
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '' && (Array.isArray(value) ? value.length > 0 : true)) {
        const paramValue = Array.isArray(value) ? value.join(',') : value.toString();
        const urlField = urlFieldMapping[key] || key;
        urlParams.set(urlField, paramValue);
      }
    });
    
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    window.history.pushState({}, '', newUrl);
  }, []);

  // Save current filter combination
  const saveCurrentFilters = useCallback(() => {
    const filterName = prompt('Enter a name for this filter combination:');
    if (filterName && filterName.trim()) {
      const newSavedFilters = {
        ...savedFilters,
        [filterName]: { ...selectedFilters, priceRange }
      };
      setSavedFilters(newSavedFilters);
      localStorage.setItem('savedFilters', JSON.stringify(newSavedFilters));
      toast.success(`Filter combination "${filterName}" saved!`);
    }
  }, [selectedFilters, priceRange, savedFilters]);

  // Load saved filter combination
  const loadSavedFilters = useCallback((filterName: string) => {
    const filters = savedFilters[filterName];
    if (filters) {
      setSelectedFilters(filters);
      if (filters.priceRange) {
        setPriceRange(filters.priceRange);
      }
      toast.success(`Loaded filter combination "${filterName}"`);
    }
  }, [savedFilters, setSelectedFilters, setPriceRange]);

  // Fetch available subcategories based on current filters
  const fetchAvailableSubcategories = useCallback(async (filters: Record<string, any>) => {
    try {
      // Create a filter object with current selections, but clean up empty values
      const cleanFilters: Record<string, any> = {};
      
      // Map frontend filter names to backend field names
      const filterMapping: Record<string, string> = {
        categoryId: 'categoryId',
        subcategoryId: 'subcategoryId', // Backend expects lowercase 'c'
        gender: 'gender',
        sizeIds: 'sizeIds',
        colorIds: 'colorIds',
        sleeveTypeId: 'sleeveTypeId', // Backend expects singular
        fitTypeId: 'fitTypeId', // Backend expects singular
        patternId: 'patternId', // Backend expects singular
        fabricId: 'fabricId', // Backend expects singular
        accessoryType: 'accessoryType',
        material: 'material',
        brand: 'brand',
        isFeatured: 'isFeatured',
        minPrice: 'minPrice',
        maxPrice: 'maxPrice',
        search: 'search',
        productType: 'productType',
        warrantyPeriod: 'warrantyPeriod'
      };
      
      // Always-array fields for backend
      const alwaysArrayFields = [
        'sleeveTypeId', 'fitTypeId', 'patternId', 'fabricId', 'colorIds', 'sizeIds'
      ];
    
    Object.entries(filters).forEach(([key, value]) => {
      // Skip empty strings, null, undefined
      if (value === undefined || value === null || value === '') {
        return;
      }
      // Skip empty arrays
      if (Array.isArray(value) && value.length === 0) {
        return;
      }
      // Skip false boolean values
      if (value === false) {
        return;
      }
      // Skip inStock property as it's not supported by backend
      if (key === 'inStock') {
        return;
      }
      // Map to backend field name
      const backendField = filterMapping[key] || key;
      // Always send these fields as arrays
      if (alwaysArrayFields.includes(backendField)) {
        if (Array.isArray(value)) {
          cleanFilters[backendField] = value;
        } else if (value !== undefined && value !== null && value !== '') {
          cleanFilters[backendField] = [value];
        }
        return;
      }
      // Handle singular ID fields
      if (backendField === 'sleeveTypeId' || backendField === 'fitTypeId' || backendField === 'patternId' || backendField === 'fabricId') {
        if (value !== undefined && value !== null && value !== '') {
          cleanFilters[backendField] = value;
        }
        return;
      }
      // Convert boolean values to strings for backend compatibility
      if (key === 'isFeatured') {
        // Only include if the value is true
        if (value === true) {
          cleanFilters[backendField] = value.toString();
        }
      } else if (key === 'brands' && Array.isArray(value)) {
        // Handle brands array properly
        cleanFilters[backendField] = value.join(',');
      } else if (Array.isArray(value)) {
        // Keep arrays as arrays for backend (sizeIds, colorIds)
        cleanFilters[backendField] = value;
      } else {
        cleanFilters[backendField] = value;
      }
    });
    
    // Add price range only if it's not the default range
    if (priceRange[0] > 0 || priceRange[1] < 10000) {
      cleanFilters.minPrice = priceRange[0] / 100;
      cleanFilters.maxPrice = priceRange[1] / 100;
    }
    
    // Add sort only if it's not the default
    if (sortBy && sortBy !== 'featured') {
      cleanFilters.sortBy = sortBy;
    }

    // Convert all array values to comma-separated strings for the API call
    Object.entries(cleanFilters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        cleanFilters[key] = value.join(',');
      }
    });

    // Add additional validation before making the API call
    if (Object.keys(cleanFilters).length === 0) {
      console.log('📝 No filters to apply, fetching all products');
    }
    
    // Make the API call with cleaned filters
    const products = await productsAPI.getAll(cleanFilters);
    
    // Extract unique subcategories from filtered products
    const subcategoryMap = new Map();
    const categoryMap = new Map();
    
    products.forEach((product: Product) => {
      if (product.subcategory) {
        const subKey = `${product.subcategory.id}-${product.subcategory.name}`;
        if (!subcategoryMap.has(subKey)) {
          subcategoryMap.set(subKey, product.subcategory);
        }
      }
      if (product.category) {
        const catKey = `${product.category.id}-${product.category.name}`;
        if (!categoryMap.has(catKey)) {
          categoryMap.set(catKey, product.category);
        }
      }
    });

    // Convert maps to arrays
    const availableSubs = Array.from(subcategoryMap.values());
    const availableCats = Array.from(categoryMap.values());

    setAvailableSubcategories(availableSubs);
    setFilteredCategories(availableCats);
  } catch (error: any) {
    console.error('❌ Error fetching available subcategories:', error);
    console.error('❌ Error details:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url
    });
  }
}, [priceRange, sortBy, productsAPI]);

  // Load initial data when component mounts
  useEffect(() => {
    loadInitialData();
  }, []);

  // Initialize filters from URL and localStorage
  useEffect(() => {
    const initializeFilters = async () => {
      try {
        // Load saved filters
        const savedFiltersData = localStorage.getItem('savedFilters');
        if (savedFiltersData) {
          setSavedFilters(JSON.parse(savedFiltersData));
        }

        // Load from URL first
        const urlParams = new URLSearchParams(window.location.search);
        const filtersFromUrl: Partial<FilterState> = {
          categoryId: urlParams.get('categoryId') ? Number(urlParams.get('categoryId')) : null,
          subcategoryId: urlParams.get('subcategoryId') ? Number(urlParams.get('subcategoryId')) : null,
          minPrice: urlParams.get('minPrice') || '',
          maxPrice: urlParams.get('maxPrice') || '',
          gender: urlParams.get('gender') || '',
          sizeIds: urlParams.get('sizeIds') ? urlParams.get('sizeIds')!.split(',').map(Number) : [],
          colorIds: urlParams.get('colorIds') ? urlParams.get('colorIds')!.split(',').map(Number) : [],
          sleeveTypeId: urlParams.get('sleeveTypeId') ? Number(urlParams.get('sleeveTypeId')) : null,
          fitTypeId: urlParams.get('fitTypeId') ? Number(urlParams.get('fitTypeId')) : null,
          patternId: urlParams.get('patternId') ? Number(urlParams.get('patternId')) : null,
          fabricId: urlParams.get('fabricId') ? Number(urlParams.get('fabricId')) : null,
          accessoryType: urlParams.get('accessoryType') || '',
          material: urlParams.get('material') || '',
          brand: urlParams.get('brand') || '',
          isFeatured: urlParams.get('isFeatured') === 'true',
          search: urlParams.get('search') || '',
          productType: urlParams.get('productType') || '',
          inStock: urlParams.get('inStock') === 'true',
          warrantyPeriod: urlParams.get('warrantyPeriod') || ''
        };

        // Load from localStorage if no URL params
        if (!urlParams.toString()) {
          const savedFilters = localStorage.getItem('productFilters');
          if (savedFilters) {
            const parsedFilters = JSON.parse(savedFilters);
            Object.assign(filtersFromUrl, parsedFilters);
          }
        }

        // Set filters
        setSelectedFilters(filtersFromUrl);

        // Update active filters manually
        const active: Record<string, any> = {};
        Object.entries(filtersFromUrl).forEach(([key, value]) => {
          if (value && value !== '' && (Array.isArray(value) ? value.length > 0 : true)) {
            active[key] = value;
          }
        });
        setActiveFilters(active);

        // Load initial data
        await loadInitialData();

        // Fetch initial available subcategories (even with no filters to show all categories)
        fetchAvailableSubcategories(filtersFromUrl);

        // Load initial products - call directly without dependency
        if (onProductsLoad) {
          try {
            // Clean filters using the same logic as loadProducts
            const cleanFilters: Record<string, any> = {};
            
            // Map frontend filter names to backend field names
            const filterMapping: Record<string, string> = {
              categoryId: 'categoryId',
              subcategoryId: 'subcategoryId', // Backend expects lowercase 'c'
              gender: 'gender',
              sizeIds: 'sizeIds',
              colorIds: 'colorIds',
              sleeveTypeId: 'sleeveTypeId', // Backend expects singular
              fitTypeId: 'fitTypeId', // Backend expects singular
              patternId: 'patternId', // Backend expects singular
              fabricId: 'fabricId', // Backend expects singular
              accessoryType: 'accessoryType',
              material: 'material',
              brand: 'brand',
              isFeatured: 'isFeatured',
              minPrice: 'minPrice',
              maxPrice: 'maxPrice',
              search: 'search',
              productType: 'productType',
              warrantyPeriod: 'warrantyPeriod'
            };
            
            // Only include non-empty filter values
            Object.entries(filtersFromUrl).forEach(([key, value]) => {
              // Skip empty strings, null, undefined
              if (value === undefined || value === null || value === '') {
                return;
              }
              
              // Skip empty arrays
              if (Array.isArray(value) && value.length === 0) {
                return;
              }
              
              // Skip false boolean values
              if (value === false) {
                return;
              }
              
              // Skip inStock property as it's not supported by backend
              if (key === 'inStock') {
                return;
              }
              
              // Map to backend field name
              const backendField = filterMapping[key] || key;
              
              // Convert boolean values to strings for backend compatibility
              if (key === 'isFeatured') {
                // Only include if the value is true
                if (value === true) {
                  cleanFilters[backendField] = value.toString();
                }
              } else if (key === 'brands' && Array.isArray(value)) {
                // Handle brands array properly
                cleanFilters[backendField] = value.join(',');
              } else if (Array.isArray(value)) {
                // Keep arrays as arrays for backend (sizeIds, colorIds)
                cleanFilters[backendField] = value;
              } else {
                cleanFilters[backendField] = value;
              }
            });
            
            // Add price range only if it's not the default range
            if (priceRange[0] > 0 || priceRange[1] < 10000) {
              cleanFilters.minPrice = priceRange[0] / 100;
              cleanFilters.maxPrice = priceRange[1] / 100;
            }
            
            // Add sort only if it's not the default
            if (sortBy && sortBy !== 'featured') {
              cleanFilters.sortBy = sortBy;
            }

            console.log('📡 Making initial API call with cleaned filters:', cleanFilters);
            const products = await productsAPI.getAll(cleanFilters);
            onProductsLoad(products, products.length);
          } catch (error: any) {
            console.error('❌ Error loading initial products:', error);
            console.error('❌ Error details:', {
              message: error.message,
              status: error.response?.status,
              statusText: error.response?.statusText,
              data: error.response?.data,
              url: error.config?.url
            });
            onProductsLoad([], 0);
          }
        }

      } catch (error) {
        console.error('Error initializing filters:', error);
      }
    };

    initializeFilters();
  }, [fetchAvailableSubcategories]);

  // Build query parameters for API call
  const buildQueryParams = useCallback((filters: Record<string, any>) => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      // Skip inStock property as it's not supported by backend
      if (key === 'inStock') {
        return;
      }
      
      if (value && value !== '' && (Array.isArray(value) ? value.length > 0 : true)) {
        if (Array.isArray(value)) {
          // Keep arrays as arrays for backend (sizeIds, colorIds)
          params.append(key, value.join(','));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    return params.toString();
  }, []);

  // Load filtered products
  const loadProducts = useCallback(async (currentFilters: Record<string, any> = selectedFilters) => {
    if (setLoading) setLoading(true);
    
    try {
      // Clean filters using the same logic as fetchAvailableSubcategories
      const cleanFilters: Record<string, any> = {};
      
      // Map frontend filter names to backend field names
      const filterMapping: Record<string, string> = {
        categoryId: 'categoryId',
        subcategoryId: 'subcategoryId', // Backend expects lowercase 'c'
        gender: 'gender',
        sizeIds: 'sizeIds',
        colorIds: 'colorIds',
        sleeveTypeId: 'sleeveTypeId', // Backend expects singular
        fitTypeId: 'fitTypeId', // Backend expects singular
        patternId: 'patternId', // Backend expects singular
        fabricId: 'fabricId', // Backend expects singular
        accessoryType: 'accessoryType',
        material: 'material',
        brand: 'brand',
        isFeatured: 'isFeatured',
        minPrice: 'minPrice',
        maxPrice: 'maxPrice',
        search: 'search',
        productType: 'productType',
        warrantyPeriod: 'warrantyPeriod'
      };
    
    // Always-array fields for backend
    const alwaysArrayFields = [
      'sleeveTypeId', 'fitTypeId', 'patternId', 'fabricId', 'colorIds', 'sizeIds'
    ];
    
    // Only include non-empty filter values
    Object.entries(currentFilters).forEach(([key, value]) => {
      // Skip empty strings, null, undefined
      if (value === undefined || value === null || value === '') {
        return;
      }
      
      // Skip empty arrays
      if (Array.isArray(value) && value.length === 0) {
        return;
      }
      
      // Skip false boolean values
      if (value === false) {
        return;
      }
      
      // Skip inStock property as it's not supported by backend
      if (key === 'inStock') {
        return;
      }
      
      // Map to backend field name
      const backendField = filterMapping[key] || key;
      
      // Always send these fields as arrays
      if (alwaysArrayFields.includes(backendField)) {
        if (Array.isArray(value)) {
          cleanFilters[backendField] = value;
        } else if (value !== undefined && value !== null && value !== '') {
          cleanFilters[backendField] = [value];
        }
        return;
      }
      
      // Handle singular ID fields
      if (backendField === 'sleeveTypeId' || backendField === 'fitTypeId' || backendField === 'patternId' || backendField === 'fabricId') {
        if (value !== undefined && value !== null && value !== '') {
          cleanFilters[backendField] = value;
        }
        return;
      }
      
      // Convert boolean values to strings for backend compatibility
      if (key === 'isFeatured') {
        // Only include if the value is true
        if (value === true) {
          cleanFilters[backendField] = value.toString();
        }
      } else if (key === 'brands' && Array.isArray(value)) {
        // Handle brands array properly
        cleanFilters[backendField] = value.join(',');
      } else if (Array.isArray(value)) {
        // Keep arrays as arrays for backend (sizeIds, colorIds)
        cleanFilters[backendField] = value;
      } else {
        cleanFilters[backendField] = value;
      }
    });
    
    // Add price range only if it's not the default range
    if (priceRange[0] > 0 || priceRange[1] < 10000) {
      cleanFilters.minPrice = priceRange[0] / 100;
      cleanFilters.maxPrice = priceRange[1] / 100;
    }
    
    // Add sort only if it's not the default
    if (sortBy && sortBy !== 'featured') {
      cleanFilters.sortBy = sortBy;
    }

    // Convert all array values to comma-separated strings for the API call
    Object.entries(cleanFilters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        cleanFilters[key] = value.join(',');
      }
    });

    console.log('📡 Making API call with cleaned filters:', cleanFilters);
    console.log('🔍 Category ID:', cleanFilters.categoryId);
    console.log('🔍 Subcategory ID:', cleanFilters.subcategoryId);
    console.log('🔍 Size IDs:', cleanFilters.sizeIds);
    console.log('🔍 Color IDs:', cleanFilters.colorIds);
    console.log('🔍 Sleeve Type ID:', cleanFilters.sleeveTypeId);
    console.log('🔍 Fit Type ID:', cleanFilters.fitTypeId);
    console.log('🔍 Pattern ID:', cleanFilters.patternId);
    console.log('🔗 Final URL parameters:', new URLSearchParams(cleanFilters).toString());
    
    // Add additional validation before making the API call
    if (Object.keys(cleanFilters).length === 0) {
      console.log('📝 No filters to apply, fetching all products');
    }
    
    // Make the API call with cleaned filters
    const products = await productsAPI.getAll(cleanFilters);
    
    console.log('📦 Received products:', products);
    console.log('📊 Number of products returned:', products.length);
    
    if (onProductsLoad) {
      console.log('📤 Calling onProductsLoad with:', products.length, 'products');
      console.log('📤 First product:', products[0]);
      onProductsLoad(products, products.length);
    } else {
      console.warn('⚠️ onProductsLoad callback is not provided!');
    }
  } catch (error: any) {
    console.error('❌ Error loading products:', error);
    console.error('❌ Error details:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url
    });
    
    if (onProductsLoad) {
      onProductsLoad([], 0);
    }
  } finally {
    if (setLoading) setLoading(false);
  }
}, [selectedFilters, priceRange, sortBy, onProductsLoad, setLoading, productsAPI]);

  // Load initial data (categories, sizes, colors, etc.)
  const loadInitialData = async () => {
    try {
      setFilterOptions(prev => ({ ...prev, loading: true, error: null }));
      
    console.log('🔄 Loading initial filter data...');
    const data = await backendDataAPI.getAll();
    console.log('📊 Backend data received:', data);
    console.log('🎨 Colors count:', data.colors?.length || 0);
    console.log('👕 Sleeve types count:', data.sleeveTypes?.length || 0);
    console.log('🎭 Patterns count:', data.patterns?.length || 0);
    console.log('👖 Fit types count:', data.fitTypes?.length || 0);
    console.log('🧵 Fabrics count:', data.fabrics?.length || 0);
    console.log('📏 Sizes count:', data.sizes?.length || 0);
    console.log('👜 Accessory types count:', data.accessoryTypes?.length || 0);
    
    setFilterOptions(prev => ({
      ...prev,
      colors: data.colors || [],
      sleeveTypes: data.sleeveTypes || [],
      patterns: data.patterns || [],
      fitTypes: data.fitTypes || [],
      fabrics: data.fabrics || [],
      sizes: data.sizes || [],
      accessoryTypes: data.accessoryTypes || [],
        loading: false,
        error: null
    }));
    
    console.log('✅ Filter options updated successfully');
    
    // Load categories and subcategories
    await loadCategoriesAndSubcategories();
  } catch (error: any) {
    console.error('❌ Error loading initial data:', error);
      setFilterOptions(prev => ({
        ...prev,
        loading: false,
      error: error.message
      }));
    }
  };

  const loadCategoriesAndSubcategories = async () => {
    try {
      console.log('🔄 Loading categories and subcategories...');
      const [categories, subcategories] = await Promise.all([
        productsAPI.getCategories(),
        productsAPI.getSubCategories()
      ]);

      console.log('🔄 Raw categories:', categories);
      console.log('🔄 Raw subcategories:', subcategories);

      // Associate subcategories with their categories
      const categoriesWithSubcategories = categories?.filter(cat => cat.isActive).map(category => {
        // Filter subcategories that belong to this category
        const categorySubcategories = subcategories?.filter(sub => {
          // Check if subcategory belongs to this category
          const belongsToCategory = sub.categoryId === category.id || sub.category?.id === category.id;
          const isActive = sub.isActive !== false; // Default to true if not specified
          return belongsToCategory && isActive;
        }) || [];
        
        console.log(`🔄 Category ${category.name} (${category.id}) has ${categorySubcategories.length} subcategories:`, categorySubcategories);
        return {
          ...category,
          subcategories: categorySubcategories
        };
      }) || [];

      console.log('🔄 Final categories with subcategories:', categoriesWithSubcategories);

      setFilterOptions(prev => ({
        ...prev,
        categories: categoriesWithSubcategories
      }));
      
      console.log('✅ Categories and subcategories loaded successfully');
    } catch (error: any) {
      console.error('❌ Error loading categories and subcategories:', error);
    }
  };

  // Debounced product loading
  const debouncedLoadProducts = useCallback((filters: Record<string, any>) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timer = setTimeout(() => {
      loadProducts(filters);
    }, 500); // 500ms delay

    setDebounceTimer(timer);
  }, [loadProducts, debounceTimer]);

  // Handle filter changes
  const handleFilterChange = useCallback((filterType: string, value: any, checked?: boolean) => {
    let newValue;
    
    if (typeof checked === 'boolean') {
      // Handle checkbox filters
      const currentValues = selectedFilters[filterType] || [];
      if (checked) {
        newValue = [...currentValues, value];
      } else {
        newValue = currentValues.filter(v => v !== value);
      }
    } else {
      // Handle single value filters
      // Treat "all" values as undefined (no filter)
      if (value === 'all') {
        newValue = undefined;
      } else {
        // Special handling for array-based filters that should always remain arrays
        if (filterType === 'colorIds' || filterType === 'sizeIds') {
          // These should always be arrays
          if (Array.isArray(value)) {
            // Value is already an array, filter out invalid values
            newValue = value.filter(v => v !== undefined && v !== null && !isNaN(v));
          } else {
            // Convert single value to array, but validate it first
            const numValue = Number(value);
            if (isNaN(numValue)) {
              console.warn('Invalid value for', filterType, ':', value);
              newValue = undefined;
            } else {
              newValue = [numValue];
            }
          }
        } else if (filterType === 'sleeveTypeId' || filterType === 'fitTypeId' || filterType === 'patternId' || filterType === 'fabricId') {
          // These should be single values for backend compatibility
          const numValue = Number(value);
          if (isNaN(numValue)) {
            console.warn('Invalid value for', filterType, ':', value);
            newValue = undefined;
          } else {
            newValue = numValue;
          }
        } else if (filterType.endsWith('Id')) {
          // Convert to number for other ID-based filters
          newValue = Number(value);
        } else {
          newValue = value;
        }
      }
    }
    
    const newFilters = { ...selectedFilters };
    
    // Only set the filter if it has a valid value
    if (newValue !== undefined && newValue !== null && newValue !== false && 
        (Array.isArray(newValue) ? newValue.length > 0 : true)) {
      newFilters[filterType] = newValue;
    } else {
      // Remove the filter if it's empty, undefined, or false
      delete newFilters[filterType];
    }

    // Update active filters for display
    updateActiveFilters(newFilters);
    
    // Update URL
    updateURL(newFilters);
    
    // Save to localStorage
    localStorage.setItem('productFilters', JSON.stringify(newFilters));
    
    // Call callback if provided
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }

    // Load products with new filters using debounced version
    debouncedLoadProducts(newFilters);
    
    // Trigger subcategory update when filters change
    setTimeout(() => {
      fetchAvailableSubcategories(newFilters);
    }, 500);
    
    return newFilters;
  }, [onFiltersChange, debouncedLoadProducts, fetchAvailableSubcategories, updateActiveFilters, updateURL]);

  // Handle category change
  const handleCategoryChange = useCallback((categoryId: string | null) => {
    const numericCategoryId = categoryId && categoryId !== 'all' ? Number(categoryId) : null;
    setSelectedFilters((prev) => ({
      ...prev,
      categoryId: numericCategoryId,
      subcategoryId: null,
    }));
    // No need to fetch subcategories here anymore
  }, [setSelectedFilters]);

  // Handle subcategory change
  const handleSubcategoryChange = useCallback((subcategoryId: string | null) => {
    const numericSubcategoryId = subcategoryId && subcategoryId !== 'all' ? Number(subcategoryId) : null;
    
    setSelectedFilters(prev => {
      const newFilters = {
        ...prev,
        subcategoryId: numericSubcategoryId
      };

      updateActiveFilters(newFilters);
      updateURL(newFilters);
      localStorage.setItem('productFilters', JSON.stringify(newFilters));
      
      if (onFiltersChange) {
        onFiltersChange(newFilters);
      }

      debouncedLoadProducts(newFilters);
      
      // Trigger subcategory update
      setTimeout(() => {
        fetchAvailableSubcategories(newFilters);
      }, 500);
      
      return newFilters;
    });
  }, [onFiltersChange, debouncedLoadProducts, fetchAvailableSubcategories, updateActiveFilters, updateURL]);

  // Remove a specific filter
  const removeFilter = useCallback((filterType: string) => {
    setSelectedFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[filterType];
      
      updateActiveFilters(newFilters);
      updateURL(newFilters);
      localStorage.setItem('productFilters', JSON.stringify(newFilters));
      
      if (onFiltersChange) {
        onFiltersChange(newFilters);
      }

      debouncedLoadProducts(newFilters);
      
      // Trigger subcategory update
      setTimeout(() => {
        fetchAvailableSubcategories(newFilters);
      }, 500);
      
      return newFilters;
    });
  }, [onFiltersChange, debouncedLoadProducts, updateActiveFilters, updateURL, fetchAvailableSubcategories]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    const emptyFilters = {};
    
    setSelectedFilters(emptyFilters);
    setPriceRange([0, 10000]);
    setActiveFilters(emptyFilters);
    setSubcategories([]);
    
    // Clear URL
    window.history.pushState({}, '', window.location.pathname);
    
    // Clear localStorage
    localStorage.removeItem('productFilters');
    
    if (onFiltersChange) {
      onFiltersChange(emptyFilters);
    }

    debouncedLoadProducts(emptyFilters);
  }, [onFiltersChange, debouncedLoadProducts, setPriceRange]);

  // Get category-specific filter options
  const getCategorySpecificFilters = useCallback(() => {
    if (selectedCategory === 'all') return null;
    
    const selectedCategoryData = filterOptions.categories.find(cat => 
      cat.name.toLowerCase() === selectedCategory.toLowerCase()
    );
    
    if (!selectedCategoryData) return null;
    
    const categoryName = selectedCategoryData.name.toLowerCase();
    const isAccessories = categoryName.includes('accessory') || categoryName.includes('accessories');
    const isClothing = categoryName.includes('clothing') || 
                      categoryName.includes('men') || 
                      categoryName.includes('women') || 
                      categoryName.includes('kids') ||
                      categoryName.includes('shirt') ||
                      categoryName.includes('pant') ||
                      categoryName.includes('dress') ||
                      categoryName.includes('jacket');
    
    return {
      isAccessories,
      isClothing,
      showClothingFilters: isClothing,
      showAccessoryFilters: isAccessories,
      selectedCategoryData
    };
  }, [selectedCategory, filterOptions.categories]);

  const categoryFilters = getCategorySpecificFilters();

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const renderFilterSection = (
    title: string, 
    sectionKey: string, 
    children: React.ReactNode,
    defaultExpanded: boolean = true
  ) => {
    const isExpanded = expandedSections[sectionKey] ?? defaultExpanded;
    
    return (
      <div className="border-b border-gray-200 dark:border-gray-700 last:border-b-0">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex items-center justify-between py-4 px-0 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
            {title}
          </h3>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          )}
        </button>
        
        {isExpanded && (
          <div className="pb-4 space-y-3">
            {children}
        </div>
        )}
    </div>
  );
  };

  if (filterOptions.loading) {
    return (
      <Card className="sticky top-4">
        <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5" />
              Filters
              <Loader2 className="h-4 w-4 animate-spin" />
            </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="animate-pulse space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
        </div>
            <div className="text-center text-sm text-gray-500">
              Loading filter options...
      </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (filterOptions.error) {
  return (
      <Card className="sticky top-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-red-500 text-sm mb-2">{filterOptions.error}</p>
            <Button 
              variant="outline" 
              size="sm"
              onClick={loadInitialData}
            >
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <Card className="w-full max-w-sm lg:max-w-xs">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={saveCurrentFilters}
                    className="h-8 w-8 p-0"
                  >
                    <Save className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Save current filters</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSavedFilters(!showSavedFilters)}
                    className="h-8 w-8 p-0"
                  >
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Saved filter combinations</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedFilters({});
                      setPriceRange([0, 10000]);
                      toast.success('All filters cleared');
                    }}
                    className="h-8 w-8 p-0"
                  >
                    <FilterX className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Clear all filters</TooltipContent>
              </Tooltip>
            </div>
      </div>

          {/* Active Filters Display */}
          {Object.keys(activeFilters).length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Active Filters ({Object.keys(activeFilters).length})
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedFilters({});
                    setPriceRange([0, 10000]);
                  }}
                  className="h-6 px-2 text-xs"
                >
                  Clear All
                </Button>
          </div>
              <div className="flex flex-wrap gap-1">
                {Object.entries(activeFilters).map(([key, value]) => (
                  <Badge
                    key={key}
                    variant="secondary"
                    className="text-xs cursor-pointer hover:bg-red-100 hover:text-red-700"
                    onClick={() => removeFilter(key)}
                  >
                    {key}: {Array.isArray(value) ? value.join(', ') : value}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                ))}
        </div>
      </div>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Saved Filters Section */}
          {showSavedFilters && Object.keys(savedFilters).length > 0 && (
            <div className="space-y-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Saved Filter Combinations
              </div>
              {Object.keys(savedFilters).map((filterName) => (
                <div key={filterName} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{filterName}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => loadSavedFilters(filterName)}
                    className="h-6 px-2 text-xs"
                  >
                    Load
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Category Section */}
          {renderFilterSection('Category', 'category', (
            <Select 
              value={selectedFilters.categoryId?.toString() || 'all'} 
              onValueChange={(value) => handleCategoryChange(value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {filterOptions.categories.length > 0 ? (
                  filterOptions.categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-categories" disabled>No categories available</SelectItem>
                )}
              </SelectContent>
            </Select>
          ))}

          {/* Subcategory Section */}
          {renderFilterSection('Subcategory', 'subcategory', (
            <Select 
              value={selectedFilters.subcategoryId?.toString() || 'all'} 
              onValueChange={(value) => handleSubcategoryChange(value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select subcategory" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subcategories</SelectItem>
                {subcategories.length > 0 ? (
                  subcategories.map((subcategory) => (
                    <SelectItem key={subcategory.id} value={subcategory.id.toString()}>
                      {subcategory.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-subcategories" disabled>No subcategories available</SelectItem>
                )}
              </SelectContent>
            </Select>
          ))}

          {/* Sort Section */}
          {renderFilterSection('Sort By', 'sort', (
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="sold-count">Most Popular</SelectItem>
                <SelectItem value="stock">In Stock</SelectItem>
              </SelectContent>
            </Select>
          ))}

          {/* Price Range Section */}
          {renderFilterSection('Price Range', 'price', (
            <div className="space-y-4">
          <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>₹{priceRange[0] / 100}</span>
                  <span>₹{priceRange[1] / 100}</span>
                </div>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={10000}
                  min={0}
                  step={100}
                  className="w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="min-price" className="text-xs">Min Price</Label>
                  <Input
                    id="min-price"
                    type="number"
                    value={selectedFilters.minPrice || ''}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    placeholder="0"
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <Label htmlFor="max-price" className="text-xs">Max Price</Label>
                  <Input
                    id="max-price"
                    type="number"
                    value={selectedFilters.maxPrice || ''}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    placeholder="10000"
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Gender Section */}
          {renderFilterSection('Gender', 'gender', (
            <Select 
              value={selectedFilters.gender || 'all'} 
              onValueChange={(value) => handleFilterChange('gender', value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MEN">Men</SelectItem>
                <SelectItem value="WOMEN">Women</SelectItem>
                <SelectItem value="UNISEX">Unisex</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          ))}

          {/* Sizes Section */}
          {renderFilterSection('Sizes', 'sizes', (
            <div className="space-y-2">
              {filterOptions.sizes.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {filterOptions.sizes.map((size) => (
                    <div key={size.id} className="flex items-center space-x-2">
                <Checkbox
                        id={`size-${size.id}`}
                        checked={selectedFilters.sizeIds?.includes(size.id) || false}
                        onCheckedChange={(checked) => {
                          const currentSizes = selectedFilters.sizeIds || [];
                          const newSizes = checked
                            ? [...currentSizes, size.id]
                            : currentSizes.filter(id => id !== size.id);
                          handleFilterChange('sizeIds', newSizes);
                        }}
                      />
                      <Label htmlFor={`size-${size.id}`} className="text-sm cursor-pointer">
                        {size.name}
                      </Label>
              </div>
            ))}
          </div>
              ) : (
                <div className="text-sm text-gray-500 text-center py-4">
                  {filterOptions.loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading sizes...
        </div>
                  ) : (
                    'No sizes available'
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Colors Section */}
          {renderFilterSection('Colors', 'colors', (
            <div className="space-y-2">
              {filterOptions.colors.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {filterOptions.colors.map((color) => (
                    <div key={color.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`color-${color.id}`}
                        checked={selectedFilters.colorIds?.includes(color.id) || false}
                        onCheckedChange={(checked) => {
                          const currentColors = selectedFilters.colorIds || [];
                          const newColors = checked
                            ? [...currentColors, color.id]
                            : currentColors.filter(id => id !== color.id);
                          handleFilterChange('colorIds', newColors);
                        }}
                      />
                      <div className="flex items-center gap-2">
                        {color.hexCode && (
                          <div 
                            className="w-4 h-4 rounded border"
                            style={{ backgroundColor: color.hexCode }}
                          />
                        )}
                        <Label htmlFor={`color-${color.id}`} className="text-sm cursor-pointer">
                          {color.name}
                        </Label>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500 text-center py-4">
                  {filterOptions.loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading colors...
                    </div>
                  ) : (
                    'No colors available'
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Featured Products Section */}
          {renderFilterSection('Featured', 'featured', (
            <div className="flex items-center space-x-2">
              <Switch
                id="featured"
                checked={selectedFilters.isFeatured || false}
                onCheckedChange={(checked) => handleFilterChange('isFeatured', checked)}
              />
              <Label htmlFor="featured" className="text-sm cursor-pointer">
                Show featured products only
              </Label>
            </div>
          ))}

          {/* Sleeve Type Section */}
          {renderFilterSection('Sleeve Type', 'sleeveType', (
            <Select 
              value={selectedFilters.sleeveTypeId ? selectedFilters.sleeveTypeId.toString() : 'all'}
              onValueChange={(value) => handleFilterChange('sleeveTypeId', value === 'all' ? null : Number(value))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select sleeve type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sleeve Types</SelectItem>
                {filterOptions.sleeveTypes.length > 0 ? (
                  filterOptions.sleeveTypes.map((sleeve) => (
                    <SelectItem key={sleeve.id} value={sleeve.id.toString()}>
                      {sleeve.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-sleeve-types" disabled>No sleeve types available</SelectItem>
                )}
              </SelectContent>
            </Select>
          ))}

          {/* Fit Type Section */}
          {renderFilterSection('Fit Type', 'fitType', (
            <Select 
              value={selectedFilters.fitTypeId ? selectedFilters.fitTypeId.toString() : 'all'}
              onValueChange={(value) => {
                const newValue = value === 'all' ? null : Number(value);
                handleFilterChange('fitTypeId', newValue);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select fit type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Fit Types</SelectItem>
                {filterOptions.fitTypes.length > 0 ? (
                  filterOptions.fitTypes.map((fit) => (
                    <SelectItem key={fit.id} value={fit.id.toString()}>
                      {fit.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-fit-types" disabled>No fit types available</SelectItem>
                )}
              </SelectContent>
            </Select>
          ))}

          {/* Pattern Section */}
          {renderFilterSection('Pattern', 'pattern', (
            <Select 
              value={selectedFilters.patternId ? selectedFilters.patternId.toString() : 'all'}
              onValueChange={(value) => handleFilterChange('patternId', value === 'all' ? null : Number(value))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select pattern" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Patterns</SelectItem>
                {filterOptions.patterns.length > 0 ? (
                  filterOptions.patterns.map((pattern) => (
                    <SelectItem key={pattern.id} value={pattern.id.toString()}>
                      {pattern.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-patterns" disabled>No patterns available</SelectItem>
                )}
              </SelectContent>
            </Select>
          ))}

          {/* Accessory-specific filters */}
          {categoryFilters?.showAccessoryFilters && (
            <>
              {/* Accessory Type Section */}
              {renderFilterSection('Accessory Type', 'accessoryType', (
                <Select 
                  value={selectedFilters.accessoryType || 'all'} 
                  onValueChange={(value) => handleFilterChange('accessoryType', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select accessory type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Accessory Types</SelectItem>
                    {filterOptions.accessoryTypes.map((type) => (
                      <SelectItem key={type.id} value={type.name}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}

              {/* Material Section */}
              {renderFilterSection('Material', 'material', (
                <Select 
                  value={selectedFilters.material || 'all'} 
                  onValueChange={(value) => handleFilterChange('material', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select material" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Materials</SelectItem>
                    <SelectItem value="leather">Leather</SelectItem>
                    <SelectItem value="metal">Metal</SelectItem>
                    <SelectItem value="plastic">Plastic</SelectItem>
                    <SelectItem value="fabric">Fabric</SelectItem>
                  </SelectContent>
                </Select>
              ))}
            </>
          )}

          {/* Loading State */}
          {filterOptions.loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-pink-500" />
              <span className="ml-2 text-sm text-gray-500">Loading filters...</span>
            </div>
          )}

          {/* Error State */}
          {filterOptions.error && (
            <div className="text-center py-4">
              <p className="text-red-500 text-sm">{filterOptions.error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={loadInitialData}
                className="mt-2"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
      </Button>
    </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default ProductFilters;