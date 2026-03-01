import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { apiService, Product, Category, SubCategory, Fabric, Size, Color, SleeveType, FitType, Pattern, AccessoryType } from '@/lib/api';
import { ColorPicker } from '@/components/ui/ColorPicker';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Upload,
  Download,
  Filter,
  X,
  Info,
  Package,
  DollarSign,
  Users,
  Calendar,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Star,
  ShoppingBag,
  Tag,
  Palette,
  Ruler,
  Shield,
  Clock,
  TrendingUp,
  Heart,
  Zap,
  Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';

type ProductImage = { id: number; imagePath: string; };

// Add this type above the Products component
interface EditFormType {
  productName: string;
  description: string;
  price: string | number;
  discountPrice: string | number;
  stockQuantity: string | number;
  status: string;
  categoryId: string | number;
  subCategoryId: string | number;
  productType: string;
  gender: string;
  fabric: string;
  fabricId: number;
  sizes: string[];
  sizeIds: string;
  colors: string[];
  colorIds: string;
  sleeveType: string;
  sleeveTypeId: number;
  fitType: string;
  fitTypeId: number;
  pattern: string;
  patternId: number;
  accessoryType: string;
  material: string;
  accessoryColor: string;
  warrantyPeriod: string;
  sizeDetails: string;
  isFeatured: boolean;
  sortOrder: number;
  metaTitle: string;
  metaDescription: string;
  sku: string;
  brand: string;
  soldCount?: string | number;
}

export const Products = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState<EditFormType>({
    productName: '',
    description: '',
    price: '',
    discountPrice: '',
    stockQuantity: '',
    status: 'active',
    categoryId: '',
    subCategoryId: '',
    productType: 'clothing',
    gender: 'men',
    fabric: '',
    fabricId: 0,
    sizes: [],
    sizeIds: '',
    colors: [],
    colorIds: '',
    sleeveType: '',
    sleeveTypeId: 0,
    fitType: '',
    fitTypeId: 0,
    pattern: '',
    patternId: 0,
    accessoryType: '',
    material: '',
    accessoryColor: '',
    warrantyPeriod: '',
    sizeDetails: '',
    isFeatured: false,
    sortOrder: 0,
    metaTitle: '',
    metaDescription: '',
    sku: '',
    brand: '',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Photo upload state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [selectedEditImages, setSelectedEditImages] = useState<File[]>([]);

  // New states for fabrics, sizes, colors, sleeveTypes, fitTypes, patterns, accessoryTypes
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [sleeveTypes, setSleeveTypes] = useState<SleeveType[]>([]);
  const [fitTypes, setFitTypes] = useState<FitType[]>([]);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [accessoryTypes, setAccessoryTypes] = useState<AccessoryType[]>([]);

  // Add at the top of the component
  const [optionsLoading, setOptionsLoading] = useState(true);

  const handleEditImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedEditImages(files);
  };

  const removeEditImage = (index: number) => {
    setSelectedEditImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleEditImagePost = async () => {
    if (!editProduct || selectedEditImages.length === 0) return;
    const formData = new FormData();
    selectedEditImages.forEach((file) => {
      formData.append('images', file);
    });
    formData.append('productId', String(editProduct.id));
    try {
      const response = await apiService.uploadProductPhotos(String(editProduct.id), formData);
      if (response && response.uploadedImages) {
        setExistingImages(prev => [...prev, ...response.uploadedImages]);
        setSelectedEditImages([]);
      }
      toast({ title: 'Success', description: 'Images uploaded successfully.' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to upload images.', variant: 'destructive' });
    }
  };

  const handleDeleteExistingImage = async (imageId: number) => {
    try {
      await apiService.deleteProductImage(editProduct.id, imageId);
      setExistingImages(prev => prev.filter(img => img.id !== imageId));
      toast({ title: 'Success', description: 'Image deleted.' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete image.', variant: 'destructive' });
    }
  };

  const { toast } = useToast();

  // Configuration for API base URL
  const API_BASE_URL = '/api';

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    stock: '',
    sizes: [] as string[],
    colors: [] as string[],
    categoryId: '',
    subcategoryId: '',
    productType: 'clothing' as 'clothing' | 'accessories',
    isActive: true,
    images: [] as File[]
  });

  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const availableColors = ['Red', 'Blue', 'Green', 'Black', 'White', 'Yellow', 'Purple', 'Orange', 'Pink', 'Gray'];

  const [currentPage, setCurrentPage] = useState(1);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const pageSize = 5;

  // Filter products based on search and category filters
  const filteredProducts = products.filter(product => {
    const productName = product.productName || '';
    const description = product.description || '';

    const matchesSearch = productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || String(product.categoryId) === selectedCategory;
    const matchesSubcategory = selectedSubcategory === 'all' || String(product.subCategoryId) === selectedSubcategory;

    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  const totalPages = Math.ceil(filteredProducts.length / pageSize);
  const paginatedProducts = showAllProducts ? filteredProducts : filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Reset to first page when filters/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedSubcategory]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching products, categories, and subcategories...');

      const [productsResponse, categoriesResponse, subcategoriesResponse] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories(),
        apiService.getSubCategories()
      ]);

      console.log('📦 Products response:', productsResponse);
      console.log('📂 Categories response:', categoriesResponse);
      console.log('📁 Subcategories response:', subcategoriesResponse);

      // Handle products data - Backend returns PaginatedResponse with data array
      if (productsResponse && productsResponse.data && Array.isArray(productsResponse.data)) {
        console.log('✅ Setting products from paginated response:', productsResponse.data);
        setProducts(productsResponse.data);
      } else if (productsResponse && Array.isArray(productsResponse)) {
        console.log('✅ Setting products from array:', productsResponse);
        setProducts(productsResponse);
      } else {
        console.warn('⚠️ No products data found in response');
        setProducts([]);
      }

      // Handle categories data
      if (categoriesResponse && Array.isArray(categoriesResponse)) {
        console.log('✅ Setting categories:', categoriesResponse);
        setCategories(categoriesResponse);
      } else {
        console.warn('⚠️ No categories data found in response');
        setCategories([]);
      }

      // Handle subcategories data
      if (subcategoriesResponse && Array.isArray(subcategoriesResponse)) {
        console.log('✅ Setting subcategories:', subcategoriesResponse);
        setSubCategories(subcategoriesResponse);
      } else {
        console.warn('⚠️ No subcategories data found in response');
        setSubCategories([]);
      }

      console.log('🎯 Final state - Products:', Array.isArray(productsResponse) ? productsResponse.length : productsResponse?.data?.length || 0, 'Categories:', categoriesResponse?.length || 0, 'Subcategories:', subcategoriesResponse?.length || 0);
      console.log('🔍 Total products after setting state:', products.length);
      console.log('🔍 Filtered products count:', filteredProducts.length);
      console.log('🔍 Paginated products count:', paginatedProducts.length);
    } catch (error) {
      console.error('❌ Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch data. Please check your connection.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (product: Product) => {
    // Check if product has nested category object (from backend API)
    if (product.category && product.category.name) {
      return product.category.name;
    }
    // Fallback to categories array lookup
    const category = categories.find(c => String(c.id) === String(product.categoryId));
    return category?.name || 'Unknown Category';
  };

  const getSubcategoryName = (product: Product) => {
    // Check if product has nested subcategory object (from backend API)
    if (product.subcategory && product.subcategory.name) {
      return product.subcategory.name;
    }
    // Fallback to subcategories array lookup
    const subcategory = subcategories.find(s => String(s.id) === String(product.subCategoryId));
    return subcategory?.name || 'Unknown Subcategory';
  };

  // Helper function to get image source
  const getImageSource = (image: any, productId?: string | number): string => {
    if (!image) return '';
    if (typeof image === 'string') {
      // fallback for legacy data
      return image.startsWith('/') ? image : `/images/${image}`;
    }
    // If image is an object from backend
    if (image.imagePath) {
      // If imagePath is already a full URL or starts with /uploads, use as is
      if (image.imagePath.startsWith('http') || image.imagePath.startsWith('/uploads')) {
        return image.imagePath.startsWith('/') ? image.imagePath : `/${image.imagePath}`;
      }
      // Otherwise, assume it's a relative path
      return `/uploads/products/${productId}/${image.imagePath}`;
    }
    return '';
  };

  // Helper function to render product image
  const renderProductImage = (images: any[] | undefined, productName: string, productId?: string | number, className: string = "w-full h-full object-cover") => {
    if (!images || images.length === 0) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-100">
          <Package className="w-6 h-6 text-gray-400" />
        </div>
      );
    }

    // Get the first image
    const firstImage = images[0];
    const imageSrc = getImageSource(firstImage, productId);

    if (!imageSrc) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-100">
          <Package className="w-6 h-6 text-gray-400" />
        </div>
      );
    }

    return (
      <>
        <img
          src={imageSrc}
          alt={productName}
          className={className}
          onError={(e) => {
            // Fallback to placeholder if image fails to load
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            const fallback = target.nextElementSibling as HTMLElement;
            if (fallback) {
              fallback.classList.remove('hidden');
            }
          }}
          onLoad={(e) => {
            // Hide loading state when image loads successfully
            const target = e.target as HTMLImageElement;
            const fallback = target.nextElementSibling as HTMLElement;
            if (fallback) {
              fallback.classList.add('hidden');
            }
          }}
        />
        <div className="hidden w-full h-full flex items-center justify-center bg-gray-100">
          <Package className="w-6 h-6 text-gray-400" />
        </div>
      </>
    );
  };

  // Use selectedCategory for filtering subcategories in the filter dropdown
  const filteredSubcategories = selectedCategory && selectedCategory !== 'all'
    ? subcategories.filter(s => String(s.categoryId) === selectedCategory)
    : subcategories;

  // Calculate statistics
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.status === 'active').length;
  const totalStock = products.reduce((sum, p) => sum + (p.stockQuantity || 0), 0);
  const totalValue = products.reduce((sum, p) => {
    const price = typeof p.price === 'string' ? parseFloat(p.price) : p.price || 0;
    const stock = p.stockQuantity || 0;
    return sum + (price * stock);
  }, 0);

  // Fetch product details for view modal
  const handleViewProduct = async (productId: string | number) => {
    setViewLoading(true);
    setIsViewDialogOpen(true);
    try {
      const response = await apiService.getProduct(String(productId));
      setViewProduct(response);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch product details.',
        variant: 'destructive',
      });
      setViewProduct(null);
    } finally {
      setViewLoading(false);
    }
  };

  // Fetch product details for edit modal
  const handleEditProduct = async (productId: string | number) => {
    setEditLoading(true);
    setIsEditDialogOpen(true);
    try {
      const response = await apiService.getProduct(String(productId));
      setEditProduct(response);
      setExistingImages(response.images && Array.isArray(response.images) ? response.images : []);
      setSelectedEditImages([]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch product details.',
        variant: 'destructive',
      });
      setEditProduct(null);
      setEditForm({
        productName: '',
        description: '',
        price: '',
        discountPrice: '',
        stockQuantity: '',
        status: 'active',
        categoryId: '',
        subCategoryId: '',
        productType: 'clothing',
        gender: 'men',
        fabric: '',
        fabricId: 0,
        sizes: [],
        sizeIds: '',
        colors: [],
        colorIds: '',
        sleeveType: '',
        sleeveTypeId: 0,
        fitType: '',
        fitTypeId: 0,
        pattern: '',
        patternId: 0,
        accessoryType: '',
        material: '',
        accessoryColor: '',
        warrantyPeriod: '',
        sizeDetails: '',
        isFeatured: false,
        sortOrder: 0,
        metaTitle: '',
        metaDescription: '',
        sku: '',
        brand: '',
      });
      setExistingImages([]);
      setSelectedEditImages([]);
    } finally {
      setEditLoading(false);
    }
  };

  // Handle edit form changes
  const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEditCategoryChange = (value: string) => {
    setEditForm(prev => {
      const newData = { ...prev, categoryId: value };

      // Auto-derive gender and product type
      if (value === '1') { // Men
        newData.gender = 'men';
        newData.productType = 'clothing';
      } else if (value === '2') { // Women
        newData.gender = 'women';
        newData.productType = 'clothing';
      } else if (value === '3') { // Kids
        newData.gender = 'kids';
        newData.productType = 'clothing';
      } else if (value === '4') { // Accessories
        newData.gender = 'unisex';
        newData.productType = 'accessories';
      }

      return newData;
    });
  };



  // Handle file selection for photo upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  // Remove selected file
  const removeSelectedFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Upload photos
  const handleUploadPhotos = async () => {
    if (!editProduct || selectedFiles.length === 0) return;

    setUploadingPhotos(true);
    try {
      const formData = new FormData();
      // Add each file as 'images'
      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });
      // Add productId
      formData.append('productId', String(editProduct.id));

      // Use the real API (no mock/alternative)
      const response = await apiService.uploadProductPhotos(String(editProduct.id), formData);

      if (response && response.uploadedImages) {
        setExistingImages(prev => [...prev, ...response.uploadedImages]);
      }

      toast({
        title: 'Success',
        description: 'Photos uploaded successfully.',
      });
      setSelectedFiles([]);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload photos. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setUploadingPhotos(false);
    }
  };

  // Delete photo
  const handleDeletePhoto = async (photoId: string | number) => {
    if (!editProduct) return;

    try {
      try {
        // Try primary delete method
        await apiService.deleteProductPhoto(String(editProduct.id), String(photoId));
      } catch (error) {
        console.log('🔄 Primary delete failed, trying alternative method...');
        // Try alternative delete method
        await apiService.deleteProductPhotoAlternative(String(editProduct.id), String(photoId));
      }

      toast({
        title: 'Success',
        description: 'Photo deleted successfully.',
      });

      // Remove from local state immediately for better UX
      setExistingImages(prev => prev.filter(img => img.id !== photoId));

    } catch (error) {
      console.error('❌ Photo delete error:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete photo. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Submit edit form
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;

    // Validate required fields for clothing products
    if (editForm.productType === 'clothing') {
      const colorIds = editForm.colors && Array.isArray(editForm.colors)
        ? editForm.colors.map(colorName => {
          const color = colors.find(c => c.name === colorName);
          return color ? color.id : null;
        }).filter(id => id !== null)
        : [];

      const sizeIds = editForm.sizes && Array.isArray(editForm.sizes)
        ? editForm.sizes.map(sizeName => {
          const size = sizes.find(s => s.name === sizeName);
          return size ? size.id : null;
        }).filter(id => id !== null)
        : [];

      if (colorIds.length === 0) {
        toast({ title: 'Validation Error', description: 'At least one color is required for clothing products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (sizeIds.length === 0) {
        toast({ title: 'Validation Error', description: 'A size is required for clothing products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (colorIds.length > 20) {
        toast({ title: 'Validation Error', description: 'Maximum 20 colors allowed.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }
    }

    // Validate required fields for accessory products
    if (editForm.productType === 'accessories') {
      if (!editForm.productName || editForm.productName.trim() === '') {
        toast({ title: 'Validation Error', description: 'Product name is required for accessory products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (!editForm.price || Number(editForm.price) <= 0) {
        toast({ title: 'Validation Error', description: 'Valid price is required for accessory products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (!editForm.stockQuantity || Number(editForm.stockQuantity) < 0) {
        toast({ title: 'Validation Error', description: 'Valid stock quantity is required for accessory products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (!editForm.categoryId || editForm.categoryId === '') {
        toast({ title: 'Validation Error', description: 'Category is required for accessory products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (!editForm.accessoryType || editForm.accessoryType.trim() === '') {
        toast({ title: 'Validation Error', description: 'Accessory type is required for accessory products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }

      if (!editForm.material || editForm.material.trim() === '') {
        toast({ title: 'Validation Error', description: 'Material is required for accessory products.', variant: 'destructive' });
        setEditSubmitting(false);
        return;
      }
    }

    setEditSubmitting(true);
    try {
      const formData = new FormData();

      // Basic product information
      formData.append('productName', editForm.productName || '');
      formData.append('description', editForm.description || '');
      formData.append('price', String(editForm.price || 0));
      formData.append('discountPrice', String(editForm.discountPrice || 0));
      formData.append('stockQuantity', String(editForm.stockQuantity || 0));
      formData.append('status', editForm.status || 'active');
      formData.append('categoryId', String(editForm.categoryId || 0));
      formData.append('subCategoryId', String(editForm.subCategoryId || 0));
      // Map productType to API expected values
      const apiProductType = editForm.productType === 'accessories' ? 'accessory' : 'clothing';
      formData.append('productType', apiProductType);

      console.log('🔍 Product type mapping:', {
        formProductType: editForm.productType,
        apiProductType: apiProductType
      });
      formData.append('gender', editForm.gender || 'men');

      // Handle clothing-specific fields based on product type
      if (editForm.productType === 'clothing') {
        const fabricId = editForm.fabric ? fabrics.find(f => f.name === editForm.fabric)?.id || 0 : 0;
        const sleeveTypeId = editForm.sleeveType ? sleeveTypes.find(s => s.name === editForm.sleeveType)?.id || 0 : 0;
        const fitTypeId = editForm.fitType ? fitTypes.find(f => f.name === editForm.fitType)?.id || 0 : 0;
        const patternId = editForm.pattern ? patterns.find(p => p.name === editForm.pattern)?.id || 0 : 0;

        formData.append('fabricId', String(fabricId));
        formData.append('sleeveTypeId', String(sleeveTypeId));
        formData.append('fitTypeId', String(fitTypeId));
        formData.append('patternId', String(patternId));
      } else {
        // For accessory products, don't send clothing fields at all
        // The API will handle these as null/undefined for accessories
      }

      // Handle accessory-specific fields based on product type
      if (editForm.productType === 'accessories') {
        formData.append('accessoryType', editForm.accessoryType || '');
        formData.append('material', editForm.material || '');
        formData.append('accessoryColor', editForm.accessoryColor || '');
        formData.append('warrantyPeriod', editForm.warrantyPeriod || '');
        formData.append('sizeDetails', editForm.sizeDetails || '');

        // Debug logging for accessory fields
        console.log('🔍 Accessory fields being sent:', {
          accessoryType: editForm.accessoryType,
          material: editForm.material,
          accessoryColor: editForm.accessoryColor,
          warrantyPeriod: editForm.warrantyPeriod,
          sizeDetails: editForm.sizeDetails
        });
      } else {
        // For clothing products, send empty strings for accessory fields
        formData.append('accessoryType', '');
        formData.append('material', '');
        formData.append('accessoryColor', '');
        formData.append('warrantyPeriod', '');
        formData.append('sizeDetails', '');
      }

      // Handle colors and sizes based on product type
      if (editForm.productType === 'clothing') {
        // For clothing: send colorIds and sizeIds as arrays
        const colorIds = editForm.colors && Array.isArray(editForm.colors)
          ? editForm.colors.map(colorName => {
            const color = colors.find(c => c.name === colorName);
            return color ? color.id : null;
          }).filter(id => id !== null)
          : [];

        const sizeIds = editForm.sizes && Array.isArray(editForm.sizes)
          ? editForm.sizes.map(sizeName => {
            const size = sizes.find(s => s.name === sizeName);
            return size ? size.id : null;
          }).filter(id => id !== null)
          : [];

        // Append arrays as individual entries for FormData (backend expects arrays)
        colorIds.forEach(id => formData.append('colorIds[]', String(id)));
        sizeIds.forEach(id => formData.append('sizeIds[]', String(id)));
      }
      // For accessories: DO NOT send colors and sizes fields at all

      // Debug logging for form data
      console.log('🔍 Form data being sent:', {
        productType: apiProductType,
        isAccessory: editForm.productType === 'accessories',
        hasColors: editForm.productType === 'clothing' ? 'Yes (colorIds[])' : 'No (not sent)',
        hasSizes: editForm.productType === 'clothing' ? 'Yes (sizeIds[])' : 'No (not sent)'
      });

      // Other fields
      formData.append('isFeatured', String(editForm.isFeatured || false));
      formData.append('sortOrder', String(editForm.sortOrder || 0));
      formData.append('metaTitle', editForm.metaTitle || '');
      formData.append('metaDescription', editForm.metaDescription || '');
      formData.append('sku', editForm.sku || '');
      formData.append('brand', editForm.brand || '');

      // Handle images: if new images are uploaded, they replace existing ones
      // If no new images are uploaded, existing images are kept
      if (selectedEditImages && selectedEditImages.length > 0) {
        selectedEditImages.forEach((file) => {
          formData.append('images', file);
        });
      }

      await apiService.updateProduct(String(editProduct.id), formData);
      toast({ title: 'Success', description: 'Product updated successfully.' });
      setIsEditDialogOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update product.', variant: 'destructive' });
    } finally {
      setEditSubmitting(false);
    }
  };

  // Handle delete product
  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteDialogOpen(true);
  };

  // Confirm delete product
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await apiService.deleteProduct(String(productToDelete.id));
      toast({
        title: 'Success',
        description: 'Product deleted successfully.',
      });
      setIsDeleteDialogOpen(false);
      setProductToDelete(null);
      fetchData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete product.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const navigate = useNavigate();

  // Fetch all lists on mount (or before opening edit modal)
  useEffect(() => {
    const fetchAllOptions = async () => {
      console.log('🔄 Fetching all options...');
      try {
        const [fabricsRes, sizesRes, colorsRes, sleeveTypesRes, fitTypesRes, patternsRes, accessoryTypesRes] = await Promise.all([
          apiService.getFabrics(),
          apiService.getSizes(),
          apiService.getColors(),
          apiService.getSleeveTypes(),
          apiService.getFitTypes(),
          apiService.getPatterns(),
          apiService.getAccessoryTypes(),
        ]);

        console.log('📦 Options responses:', {
          fabrics: fabricsRes,
          sizes: sizesRes,
          colors: colorsRes,
          sleeveTypes: sleeveTypesRes,
          fitTypes: fitTypesRes,
          patterns: patternsRes,
          accessoryTypes: accessoryTypesRes
        });

        // Debug fit types specifically
        console.log('🔍 Fit Types Debug:', {
          fitTypesRes,
          fitTypesResType: typeof fitTypesRes,
          fitTypesResIsArray: Array.isArray(fitTypesRes),
          fitTypesResLength: fitTypesRes?.length
        });

        setFabrics(fabricsRes || []);
        setSizes(sizesRes || []);
        setColors(colorsRes || []);
        setSleeveTypes(sleeveTypesRes || []);
        setFitTypes(fitTypesRes || []);
        setPatterns(patternsRes || []);
        setAccessoryTypes(accessoryTypesRes || []);
        setOptionsLoading(false);
        console.log('✅ Options loaded and state updated');
        console.log('🔍 Final fit types state:', fitTypesRes || []);
      } catch (error) {
        console.error('❌ Error loading options:', error);
        // Set empty arrays as fallback
        setFabrics([]);
        setSizes([]);
        setColors([]);
        setSleeveTypes([]);
        setFitTypes([]);
        setPatterns([]);
        setAccessoryTypes([]);
        setOptionsLoading(false);
      }
    };
    fetchAllOptions();
  }, []);

  // New useEffect to set editForm with mapped IDs after options and editProduct are loaded
  useEffect(() => {
    if (!editProduct || optionsLoading) return;

    console.log('🔍 Setting edit form with product data:', editProduct);
    console.log('🔍 Available options:', {
      fabrics: fabrics.length,
      sleeveTypes: sleeveTypes.length,
      fitTypes: fitTypes.length,
      patterns: patterns.length
    });
    console.log('🔍 Product fabric/sleeve/fit/pattern IDs:', {
      fabricId: editProduct.fabricId,
      sleeveTypeId: editProduct.sleeveTypeId,
      fitTypeId: editProduct.fitTypeId,
      patternId: editProduct.patternId
    });

    console.log('🔍 Product colors and sizes data:', {
      colors: editProduct.colors,
      colorsType: typeof editProduct.colors,
      colorsIsArray: Array.isArray(editProduct.colors),
      colorIds: editProduct.colorIds,
      colorIdsType: typeof editProduct.colorIds,
      colorIdsIsArray: Array.isArray(editProduct.colorIds),
      sizes: editProduct.sizes,
      sizesType: typeof editProduct.sizes,
      sizesIsArray: Array.isArray(editProduct.sizes),
      sizeIds: editProduct.sizeIds,
      sizeIdsType: typeof editProduct.sizeIds,
      sizeIdsIsArray: Array.isArray(editProduct.sizeIds)
    });

    // Map IDs to names for display
    const fabricName = editProduct.fabricId ? fabrics.find(f => f.id === editProduct.fabricId)?.name || '' : (editProduct.fabric || '');
    const sleeveTypeName = editProduct.sleeveTypeId ? sleeveTypes.find(s => s.id === editProduct.sleeveTypeId)?.name || '' : (editProduct.sleeveType || '');
    const fitTypeName = editProduct.fitTypeId ? fitTypes.find(f => f.id === editProduct.fitTypeId)?.name || '' : (editProduct.fitType || '');
    const patternName = editProduct.patternId ? patterns.find(p => p.id === editProduct.patternId)?.name || '' : (editProduct.pattern || '');

    // Debug fit type mapping
    console.log('🔍 Fit Type Mapping Debug:', {
      editProductFitTypeId: editProduct.fitTypeId,
      editProductFitType: editProduct.fitType,
      availableFitTypes: fitTypes,
      mappedFitTypeName: fitTypeName,
      foundFitType: fitTypes.find(f => f.id === editProduct.fitTypeId)
    });

    // Process colors and sizes from IDs
    let processedColors: string[] = [];
    let processedSizes: string[] = [];

    // Handle colorIds - could be string, array, or null
    if (editProduct.colorIds) {
      if (typeof editProduct.colorIds === 'string') {
        // Handle comma-separated string
        processedColors = editProduct.colorIds.split(',').map(id => {
          const colorId = parseInt(id.trim());
          return colors.find(c => c.id === colorId)?.name || '';
        }).filter(Boolean);
      } else if (Array.isArray(editProduct.colorIds)) {
        // Handle array of IDs
        processedColors = (editProduct.colorIds as (string | number)[]).map(id => {
          const colorId = typeof id === 'string' ? parseInt(id) : id;
          return colors.find(c => c.id === colorId)?.name || '';
        }).filter(Boolean);
      }
    } else if (editProduct.colors) {
      // Fallback to colors field
      if (Array.isArray(editProduct.colors)) {
        processedColors = editProduct.colors;
      } else if (typeof editProduct.colors === 'string') {
        processedColors = editProduct.colors.split(',').map(c => c.trim()).filter(Boolean);
      }
    }

    // Handle sizeIds - could be string, array, or null
    if (editProduct.sizeIds) {
      if (typeof editProduct.sizeIds === 'string') {
        // Handle comma-separated string
        processedSizes = editProduct.sizeIds.split(',').map(id => {
          const sizeId = parseInt(id.trim());
          return sizes.find(s => s.id === sizeId)?.name || '';
        }).filter(Boolean);
      } else if (Array.isArray(editProduct.sizeIds)) {
        // Handle array of IDs
        processedSizes = (editProduct.sizeIds as (string | number)[]).map(id => {
          const sizeId = typeof id === 'string' ? parseInt(id) : id;
          return sizes.find(s => s.id === sizeId)?.name || '';
        }).filter(Boolean);
      }
    } else if (editProduct.sizes) {
      // Fallback to sizes field
      if (Array.isArray(editProduct.sizes)) {
        processedSizes = editProduct.sizes;
      } else if (typeof editProduct.sizes === 'string') {
        processedSizes = (editProduct.sizes as string).split(',').map(s => s.trim()).filter(Boolean);
      }
    }

    console.log('🔍 Processed colors and sizes:', {
      processedColors,
      processedSizes,
      colorIds: editProduct.colorIds,
      sizeIds: editProduct.sizeIds
    });

    console.log('🔍 Mapped names:', {
      fabricName,
      sleeveTypeName,
      fitTypeName,
      patternName
    });

    // Debug accessory fields
    console.log('🔍 Accessory fields from database:', {
      accessoryType: editProduct.accessoryType,
      material: editProduct.material,
      accessoryColor: editProduct.accessoryColor,
      warrantyPeriod: editProduct.warrantyPeriod,
      sizeDetails: editProduct.sizeDetails
    });

    // Debug product type
    console.log('🔍 Product type from database:', {
      productType: editProduct.productType,
      productTypeType: typeof editProduct.productType,
      hasAccessoryType: !!editProduct.accessoryType,
      hasFabricId: !!editProduct.fabricId
    });

    // Debug categories and subcategories
    console.log('🔍 Categories and subcategories:', {
      categories: categories.length,
      subcategories: subcategories.length,
      productCategoryId: editProduct.categoryId,
      productSubCategoryId: editProduct.subCategoryId,
      categoryName: categories.find(c => c.id === editProduct.categoryId)?.name,
      subcategoryName: subcategories.find(s => s.id === editProduct.subCategoryId)?.name
    });

    // Determine correct product type
    let correctProductType = editProduct.productType || 'clothing';
    if (editProduct.accessoryType && !editProduct.fabricId) {
      correctProductType = 'accessories';
    } else if (editProduct.fabricId && !editProduct.accessoryType) {
      correctProductType = 'clothing';
    }

    // Handle API's 'accessory' value
    if (editProduct.productType === 'accessories') {
      correctProductType = 'accessories';
    }

    console.log('🔍 Corrected product type:', {
      original: editProduct.productType,
      corrected: correctProductType
    });

    // Validate accessory type and material values
    const validAccessoryTypes = ['watch', 'sunglasses', 'bag', 'belt', 'jewelry'];
    const validMaterials = ['leather', 'metal', 'plastic', 'fabric'];

    const accessoryType = editProduct.accessoryType && validAccessoryTypes.includes(editProduct.accessoryType.toLowerCase())
      ? editProduct.accessoryType.toLowerCase()
      : '';

    const material = editProduct.material && validMaterials.includes(editProduct.material.toLowerCase())
      ? editProduct.material.toLowerCase()
      : '';

    console.log('🔍 Validated accessory values:', {
      originalAccessoryType: editProduct.accessoryType,
      validatedAccessoryType: accessoryType,
      originalMaterial: editProduct.material,
      validatedMaterial: material
    });

    setEditForm({
      productName: editProduct.productName || '',
      description: editProduct.description || '',
      price: editProduct.price || '',
      discountPrice: editProduct.discountPrice || '',
      stockQuantity: editProduct.stockQuantity || '',
      soldCount: editProduct.soldCount || '',
      status: editProduct.status || 'active',
      categoryId: editProduct.categoryId || '',
      subCategoryId: editProduct.subCategoryId || '',
      productType: correctProductType,
      gender: editProduct.gender || 'men',
      fabric: fabricName,
      fabricId: editProduct.fabricId || 0,
      sizes: processedSizes,
      sizeIds: processedSizes.join(','),
      colors: processedColors,
      colorIds: processedColors.join(','),
      sleeveType: sleeveTypeName,
      sleeveTypeId: editProduct.sleeveTypeId || 0,
      fitType: fitTypeName,
      fitTypeId: editProduct.fitTypeId || 0,
      pattern: patternName,
      patternId: editProduct.patternId || 0,
      accessoryType: accessoryType,
      material: material,
      accessoryColor: editProduct.accessoryColor || '',
      warrantyPeriod: editProduct.warrantyPeriod || '',
      sizeDetails: editProduct.sizeDetails || '',
      isFeatured: editProduct.isFeatured || false,
      sortOrder: editProduct.sortOrder || 0,
      metaTitle: editProduct.metaTitle || '',
      metaDescription: editProduct.metaDescription || '',
      sku: editProduct.sku || '',
      brand: editProduct.brand || '',
    });

    // Debug the final form state
    console.log('🔍 Final edit form state for accessory fields:', {
      accessoryType: accessoryType,
      material: material,
      accessoryColor: editProduct.accessoryColor || '',
      warrantyPeriod: editProduct.warrantyPeriod || '',
      sizeDetails: editProduct.sizeDetails || ''
    });
  }, [editProduct, optionsLoading, fabrics, sizes, colors, sleeveTypes, fitTypes, patterns, accessoryTypes, categories, subcategories]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-xl font-semibold text-gray-700">Loading products...</div>
          <div className="text-gray-500 mt-2">Please wait while we fetch your data</div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-6 px-4 lg:px-6 max-w-7xl mx-auto w-full min-h-[calc(100vh-4rem)] space-y-6 bg-white">
      <div className="max-w-7xl mx-auto space-y-4 lg:space-y-6">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">Products</h1>
            <p className="text-gray-600">Manage your product catalog and inventory</p>
          </div>
          <Button
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center shadow"
            onClick={() => navigate('/admin/products/add')}
          >
            <Plus className="h-4 w-4 mr-2" /> Add New Product
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 xl:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(59,130,246,0.10)' }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl border border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <div className="p-6 flex flex-col items-start justify-center min-h-[110px]">
              <p className="text-xs font-semibold text-blue-500 uppercase tracking-widest mb-1">Total Products</p>
              <p className="text-4xl font-extrabold text-blue-900 mt-1 mb-1 animate-fadeIn leading-tight" style={{ letterSpacing: '-0.02em' }}>{totalProducts}</p>
            </div>
            <div className="h-1 bg-gradient-to-r from-blue-400 to-blue-600 opacity-20" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(16,185,129,0.10)' }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl border border-green-200 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <div className="p-6 flex flex-col items-start justify-center min-h-[110px]">
              <p className="text-xs font-semibold text-green-500 uppercase tracking-widest mb-1">Active Products</p>
              <p className="text-4xl font-extrabold text-green-900 mt-1 mb-1 animate-fadeIn leading-tight" style={{ letterSpacing: '-0.02em' }}>{activeProducts}</p>
            </div>
            <div className="h-1 bg-gradient-to-r from-green-400 to-green-600 opacity-20" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(251,146,60,0.10)' }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl border border-orange-200 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <div className="p-6 flex flex-col items-start justify-center min-h-[110px]">
              <p className="text-xs font-semibold text-orange-500 uppercase tracking-widest mb-1">Total Stock</p>
              <p className="text-4xl font-extrabold text-orange-900 mt-1 mb-1 animate-fadeIn leading-tight" style={{ letterSpacing: '-0.02em' }}>{totalStock}</p>
            </div>
            <div className="h-1 bg-gradient-to-r from-orange-400 to-orange-600 opacity-20" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(168,85,247,0.10)' }}
            className="bg-white/90 backdrop-blur-lg rounded-2xl border border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <div className="p-6 flex flex-col items-start justify-center min-h-[110px]">
              <p className="text-xs font-semibold text-purple-500 uppercase tracking-widest mb-1">Total Value</p>
              <p className="text-4xl font-extrabold text-purple-900 mt-1 mb-1 animate-fadeIn leading-tight" style={{ letterSpacing: '-0.02em' }}>&#8377;{totalValue.toFixed(2)}</p>
            </div>
            <div className="h-1 bg-gradient-to-r from-purple-400 to-purple-600 opacity-20" />
          </motion.div>
        </div>

        {/* Filters Section */}
        <Card className="bg-white/80 backdrop-blur-md shadow-xl border border-pink-100 rounded-2xl animate-fadeIn">
          <CardContent className="p-4 lg:p-6">
            <div className="space-y-4">
              <h3 className="text-base lg:text-lg font-semibold text-pink-600">Filters & Search</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
                <div className="md:col-span-2">
                  <Label htmlFor="search" className="text-xs font-medium mb-1 block">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-300 w-4 h-4" />
                    <Input
                      id="search"
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 h-8 text-xs border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 rounded-lg shadow-sm"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="category" className="text-xs font-medium mb-1 block">Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger id="category" className="h-8 text-xs border-pink-200 bg-white/90 rounded-lg focus:border-pink-400 focus:ring-pink-400">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-pink-200">
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={String(category.id)}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="subcategory" className="text-xs font-medium mb-1 block">Subcategory</Label>
                  <Select value={selectedSubcategory} onValueChange={setSelectedSubcategory}>
                    <SelectTrigger id="subcategory" className="h-8 text-xs border-pink-200 bg-white/90 rounded-lg focus:border-pink-400 focus:ring-pink-400">
                      <SelectValue placeholder="All Subcategories" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-pink-200">
                      <SelectItem value="all">All Subcategories</SelectItem>
                      {filteredSubcategories.map((subcategory) => (
                        <SelectItem key={subcategory.id} value={String(subcategory.id)}>
                          {subcategory.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end md:col-span-1">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategory('all');
                      setSelectedSubcategory('all');
                    }}
                    className="border-pink-200 hover:bg-pink-50 text-xs rounded-lg shadow-sm h-8 px-3"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Display */}
        <Card className="bg-white shadow-sm border border-gray-200">
          <CardHeader className="border-b border-gray-200 p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 lg:gap-4">
              <div className="min-w-0 flex-1">
                <CardTitle className="text-lg lg:text-xl font-semibold text-gray-900 truncate">
                  Products ({filteredProducts.length})
                </CardTitle>
                <p className="text-xs lg:text-sm text-gray-600 mt-1 truncate">
                  {showAllProducts
                    ? `Showing all ${filteredProducts.length} products`
                    : `Showing ${((currentPage - 1) * pageSize) + 1} to ${Math.min(currentPage * pageSize, filteredProducts.length)} of ${filteredProducts.length} products`
                  }
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAllProducts(!showAllProducts)}
                  className="border-gray-300 hover:bg-gray-50 text-sm whitespace-nowrap"
                >
                  {showAllProducts ? 'Show Paginated' : 'Show All'}
                </Button>
                <Button variant="outline" onClick={fetchData} className="border-gray-300 hover:bg-gray-50 text-sm whitespace-nowrap">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 lg:py-16 px-4">
                <div className="w-20 h-20 lg:w-24 lg:h-24 mx-auto mb-4 lg:mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <Package className="h-10 w-10 lg:h-12 lg:w-12 text-gray-400" />
                </div>
                <h3 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-sm lg:text-base text-gray-600 mb-4 lg:mb-6 max-w-md mx-auto">
                  {searchTerm || selectedCategory !== 'all' || selectedSubcategory !== 'all'
                    ? 'Try adjusting your filters or search terms to find what you\'re looking for.'
                    : 'Get started by adding your first product to your catalog.'}
                </p>
                {!searchTerm && selectedCategory === 'all' && selectedSubcategory === 'all' && (
                  <Button
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Product
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="lg:hidden">
                  <div className="space-y-3 p-4">
                    {paginatedProducts.map((product) => (
                      <div key={product.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex items-start space-x-3">
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shadow-sm flex-shrink-0">
                            {renderProductImage(product.images, product.productName, product.id)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 text-sm truncate">{product.productName}</h4>
                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                              {product.description || 'No description available'}
                            </p>
                            <div className="flex items-baseline space-x-2 mt-2">
                              <span className="text-xl font-bold text-gray-900">
                                ₹{typeof product.price === 'string' ? parseFloat(product.price).toFixed(2) : product.price}
                              </span>
                              {product.discountPrice && (
                                <span className="text-sm text-green-600 font-medium">
                                  ₹{typeof product.discountPrice === 'string' ? parseFloat(product.discountPrice).toFixed(2) : product.discountPrice}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                              <Badge className="bg-blue-100 text-blue-800 text-xs">
                                {getCategoryName(product)}
                              </Badge>
                              <span className="text-xs text-gray-600">
                                Stock: {product.stockQuantity || 0}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                              <Switch
                                checked={product.status === 'active'}
                                onCheckedChange={() => { }}
                                className="scale-75"
                              />
                              <Badge
                                variant={product.status === 'active' ? "default" : "secondary"}
                                className={product.status === 'active' ? "bg-green-100 text-green-800 text-xs" : "bg-gray-100 text-gray-800 text-xs"}
                              >
                                {product.status === 'active' ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            <div className="flex justify-end space-x-1 mt-3">
                              <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                                <Eye className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => handleEditProduct(product.id)}>
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => handleDeleteProduct(product)}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block">
                  <div className="relative">
                    <Table className="min-w-full text-sm">
                      <TableHeader>
                        <TableRow className="bg-white overflow-x-hidden">
                          <TableHead className="font-semibold text-black w-40 px-2 py-2">Product</TableHead>
                          <TableHead className="font-semibold text-black w-20 px-2 py-2">Stock</TableHead>
                          <TableHead className="font-semibold text-black w-24 px-2 py-2">Price</TableHead>
                          <TableHead className="font-semibold text-black w-28 px-2 py-2">Category</TableHead>
                          <TableHead className="font-semibold text-black w-20 px-2 py-2">Status</TableHead>
                          <TableHead className="font-semibold text-black w-24 px-2 py-2">Created</TableHead>
                          <TableHead className="font-semibold text-black w-24 px-2 py-2 text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                    </Table>
                    <div className="overflow-x-auto">
                      <Table className="min-w-full text-sm">
                        <TableBody>
                          {paginatedProducts.map((product) => (
                            <TableRow key={product.id} className="hover:bg-gray-100 transition-all duration-200 animate-fadeIn">
                              <TableCell className="px-2 py-2">
                                <div className="flex items-center space-x-2">
                                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                    {renderProductImage(product.images, product.productName, product.id, "w-full h-full object-cover")}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="font-semibold text-gray-900 truncate max-w-[120px]">{product.productName}</h4>
                                    <p className="text-xs text-gray-600 truncate max-w-[120px]">{product.description || 'No description'}</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {product.sleeveType && <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 bg-purple-50 text-purple-600 border-purple-100">{product.sleeveType}</Badge>}
                                      {product.fitType && <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 bg-orange-50 text-orange-600 border-orange-100">{product.fitType}</Badge>}
                                      {product.pattern && <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4 bg-teal-50 text-teal-600 border-teal-100">{product.pattern}</Badge>}
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="px-2 py-2">{product.stockQuantity || 0}</TableCell>
                              <TableCell className="px-2 py-2">
                                <span className="font-bold text-gray-900">₹{typeof product.price === 'string' ? parseFloat(product.price).toFixed(2) : product.price}</span>
                                {product.discountPrice && (
                                  <span className="ml-1 text-xs text-green-600 font-medium">₹{typeof product.discountPrice === 'string' ? parseFloat(product.discountPrice).toFixed(2) : product.discountPrice}</span>
                                )}
                              </TableCell>
                              <TableCell className="px-2 py-2">
                                <Badge className="bg-blue-100 text-blue-800 text-xs truncate max-w-[80px]">{getSubcategoryName(product) || 'Uncategorized'}</Badge>
                              </TableCell>
                              <TableCell className="px-2 py-2">
                                <Badge variant={product.status === 'active' ? "default" : "secondary"} className={product.status === 'active' ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>{product.status === 'active' ? "Active" : "Inactive"}</Badge>
                              </TableCell>
                              <TableCell className="px-2 py-2 whitespace-nowrap">{product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                              <TableCell className="px-2 py-2 text-center flex gap-1 justify-center">
                                <Button size="icon" variant="outline" title="View" onClick={() => handleViewProduct(product.id)}><Eye className="w-4 h-4" /></Button>
                                <Button size="icon" variant="outline" title="Edit" onClick={() => handleEditProduct(product.id)}><Edit className="w-4 h-4" /></Button>
                                <Button size="icon" variant="destructive" title="Delete" onClick={() => handleDeleteProduct(product)}><Trash2 className="w-4 h-4" /></Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>

                {/* Enhanced Pagination */}
                {!showAllProducts && totalPages > 1 && (
                  <div className="border-t border-gray-200 px-4 lg:px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="text-sm text-gray-600">
                        Page {currentPage} of {totalPages}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="border-gray-300 hover:bg-gray-50 text-sm"
                        >
                          Previous
                        </Button>
                        <div className="flex items-center space-x-1">
                          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                              pageNum = i + 1;
                            } else if (currentPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                              pageNum = totalPages - 4 + i;
                            } else {
                              pageNum = currentPage - 2 + i;
                            }

                            return (
                              <Button
                                key={pageNum}
                                variant={currentPage === pageNum ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setCurrentPage(pageNum)}
                                className={currentPage === pageNum ? "bg-blue-600 hover:bg-blue-700 text-sm" : "border-gray-300 hover:bg-gray-50 text-sm"}
                              >
                                {pageNum}
                              </Button>
                            );
                          })}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="border-gray-300 hover:bg-gray-50 text-sm"
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Product Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-white rounded-lg p-6 max-w-md w-full">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>
          {viewLoading ? (
            <div className="py-8 text-center text-gray-500">Loading...</div>
          ) : viewProduct ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {viewProduct.images && viewProduct.images.length > 0 ? (
                    <img src={getImageSource(viewProduct.images[0], viewProduct.id)} alt={viewProduct.productName} className="object-cover w-full h-full" />
                  ) : (
                    <Package className="w-12 h-12 text-gray-400" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="text-xl font-bold text-gray-900">{viewProduct.productName}</div>
                  <div className="text-gray-600">{viewProduct.description}</div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">ID: {viewProduct.id}</Badge>
                    {viewProduct.sku && <Badge variant="outline" className="text-xs">SKU: {viewProduct.sku}</Badge>}
                    {viewProduct.brand && <Badge variant="outline" className="text-xs">{viewProduct.brand}</Badge>}
                  </div>
                  <div className="flex items-baseline space-x-2 mt-2">
                    <span className="text-xl font-bold text-gray-900">
                      ₹{typeof viewProduct.price === 'string' ? parseFloat(viewProduct.price).toFixed(2) : viewProduct.price}
                    </span>
                    {viewProduct.discountPrice && (
                      <span className="text-sm text-green-600 font-medium">
                        ₹{typeof viewProduct.discountPrice === 'string' ? parseFloat(viewProduct.discountPrice).toFixed(2) : viewProduct.discountPrice}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge className="bg-blue-100 text-blue-800 text-xs">{getCategoryName(viewProduct)}</Badge>
                    {viewProduct.subCategoryId && <Badge variant="outline" className="text-xs">{getSubcategoryName(viewProduct)}</Badge>}
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="outline" className="capitalize text-xs">{viewProduct.productType || 'N/A'}</Badge>
                    <Badge variant="outline" className="capitalize text-xs">{viewProduct.gender || 'N/A'}</Badge>
                    <Badge variant={viewProduct.status === 'active' ? 'default' : 'secondary'} className={viewProduct.status === 'active' ? 'bg-green-100 text-green-800 text-xs' : 'bg-gray-100 text-gray-800 text-xs'}>{viewProduct.status === 'active' ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {Array.isArray(viewProduct.colors) && viewProduct.colors.length > 0 && viewProduct.colors.map((color: string) => (
                      <Badge key={color} className="text-xs bg-gray-200 text-gray-800">{color}</Badge>
                    ))}
                    {Array.isArray(viewProduct.sizes) && viewProduct.sizes.length > 0 && viewProduct.sizes.map((size: string) => (
                      <Badge key={size} className="text-xs bg-gray-100 text-gray-800">{size}</Badge>
                    ))}
                  </div>
                  {viewProduct.productType === 'clothing' && (
                    <div className="flex flex-col gap-1 mt-2 text-xs text-gray-600">
                      <div><span className="font-medium">Fabric:</span> {viewProduct.fabric || 'N/A'}</div>
                      <div><span className="font-medium">Sleeve Type:</span> {viewProduct.sleeveType || 'N/A'}</div>
                      <div><span className="font-medium">Fit Type:</span> {viewProduct.fitType || 'N/A'}</div>
                      <div><span className="font-medium">Pattern:</span> {viewProduct.pattern || 'N/A'}</div>
                    </div>
                  )}
                  {viewProduct.productType === 'accessories' && (
                    <div className="flex flex-col gap-1 mt-2 text-xs text-gray-600">
                      <div><span className="font-medium">Material:</span> {viewProduct.material || 'N/A'}</div>
                      <div><span className="font-medium">Warranty:</span> {viewProduct.warrantyPeriod || 'N/A'}</div>
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mt-2">Created: {viewProduct.createdAt ? new Date(viewProduct.createdAt).toLocaleString() : 'N/A'}</div>
                </div>
              </div>
              {/* Show all images if available */}
              {viewProduct.images && viewProduct.images.length > 1 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {viewProduct.images.map((img, idx) => (
                    <img key={img.id || idx} src={getImageSource(img, viewProduct.id)} alt={img.altText || viewProduct.productName} className="w-20 h-20 object-cover rounded border" />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-gray-500">No product data.</div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Product Modal */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
          </DialogHeader>
          {editLoading ? (
            <div className="py-8 text-center text-gray-500">Loading...</div>
          ) : editProduct ? (
            <form onSubmit={handleEditSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="productName">Product Name *</Label>
                    <Input
                      id="productName"
                      name="productName"
                      value={editForm.productName || ''}
                      onChange={handleEditFormChange}
                      required
                      placeholder="Enter product name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      name="sku"
                      value={editForm.sku || ''}
                      onChange={handleEditFormChange}
                      placeholder="Enter SKU code"
                    />
                  </div>
                  <div>
                    <Label htmlFor="brand">Brand</Label>
                    <Input
                      id="brand"
                      name="brand"
                      value={editForm.brand || ''}
                      onChange={handleEditFormChange}
                      placeholder="Enter brand name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Price *</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      value={editForm.price || ''}
                      onChange={handleEditFormChange}
                      required
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="discountPrice">Discount Price</Label>
                    <Input
                      id="discountPrice"
                      name="discountPrice"
                      type="number"
                      step="0.01"
                      value={editForm.discountPrice || ''}
                      onChange={handleEditFormChange}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="stockQuantity">Stock Quantity</Label>
                    <Input
                      id="stockQuantity"
                      name="stockQuantity"
                      type="number"
                      value={editForm.stockQuantity || ''}
                      onChange={handleEditFormChange}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={editForm.description || ''}
                    onChange={handleEditFormChange}
                    rows={3}
                    placeholder="Enter product description"
                  />
                </div>
                <div className="space-y-4">
                  <Label htmlFor="edit-images">Product Images</Label>
                  <p className="text-sm text-gray-500 mt-1">
                    Upload new images to replace all existing images. Existing images will be deleted.
                  </p>
                  <Input
                    id="edit-images"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleEditImageUpload}
                    className="mt-2 rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                  />
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {existingImages.map((img) => (
                      <div key={img.id} className="relative">
                        <img src={img.imagePath} alt="Existing" className="w-full h-32 object-cover rounded-lg border" />
                        <button
                          type="button"
                          onClick={() => handleDeleteExistingImage(img.id)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {selectedEditImages.map((file, idx) => (
                      <div key={file.name + idx} className="relative">
                        <img src={URL.createObjectURL(file)} alt={`New ${idx}`} className="w-full h-32 object-cover rounded-lg border" />
                        <button
                          type="button"
                          onClick={() => removeEditImage(idx)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Categories and Classification */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Categories & Classification</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="categoryId">Category</Label>
                    <Select
                      value={String(editForm.categoryId || '')}
                      onValueChange={handleEditCategoryChange}
                    >
                      <SelectTrigger className="border-pink-200 focus:ring-pink-400">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={String(category.id)}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="subCategoryId">Subcategory</Label>
                    <Select
                      value={String(editForm.subCategoryId || '')}
                      onValueChange={(value) => setEditForm(prev => ({ ...prev, subCategoryId: value }))}
                    >
                      <SelectTrigger className="border-pink-200 focus:ring-pink-400">
                        <SelectValue placeholder="Select subcategory" />
                      </SelectTrigger>
                      <SelectContent>
                        {subcategories.map((subcategory) => (
                          <SelectItem key={subcategory.id} value={String(subcategory.id)}>
                            {subcategory.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="productType">Product Type</Label>
                    {['1', '2', '3', '4'].includes(String(editForm.categoryId)) ? (
                      <div className="h-10 px-3 py-2 border border-pink-100 rounded-md bg-pink-50 text-pink-700 font-medium flex items-center text-sm">
                        {editForm.productType === 'clothing' ? 'Clothing' : 'Accessories'}
                      </div>
                    ) : (
                      <Select
                        value={editForm.productType || 'clothing'}
                        onValueChange={(value) => setEditForm(prev => ({ ...prev, productType: value }))}
                      >
                        <SelectTrigger className="border-pink-200 focus:ring-pink-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="clothing">Clothing</SelectItem>
                          <SelectItem value="accessories">Accessories</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Gender - Show only if not Men/Women/Kids category */}
                  {!['1', '2', '3'].includes(String(editForm.categoryId)) && (
                    <div>
                      <Label htmlFor="gender">Gender</Label>
                      <Select
                        value={editForm.gender || 'men'}
                        onValueChange={(value) => setEditForm(prev => ({ ...prev, gender: value }))}
                      >
                        <SelectTrigger className="border-pink-200 focus:ring-pink-400">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="men">Men</SelectItem>
                          <SelectItem value="women">Women</SelectItem>
                          <SelectItem value="unisex">Unisex</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={editForm.status || 'active'}
                      onValueChange={(value) => setEditForm(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger className="border-pink-200 focus:ring-pink-400">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2 pt-6">
                    <Switch
                      id="isFeatured"
                      checked={Boolean(editForm.isFeatured)}
                      onCheckedChange={(checked) => setEditForm(prev => ({ ...prev, isFeatured: checked }))}
                    />
                    <Label htmlFor="isFeatured" className="font-medium text-gray-700">Featured</Label>
                  </div>
                </div>
              </div>

              {/* Clothing Specific Fields */}
              {editForm.productType === 'clothing' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Clothing Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Fabric Type */}
                    <Label htmlFor="fabric">Fabric Type</Label>
                    <Select
                      value={editForm.fabric || ''}
                      onValueChange={val => {
                        const selectedFabric = fabrics.find(f => f.name === val);
                        setEditForm(prev => ({
                          ...prev,
                          fabric: val,
                          fabricId: selectedFabric?.id || 0
                        }));
                      }}
                    >
                      <SelectTrigger id="fabric">
                        <SelectValue placeholder="Select fabric type" />
                      </SelectTrigger>
                      <SelectContent>
                        {fabrics.map(f => (
                          <SelectItem key={f.name} value={f.name}>{f.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {/* Sleeve Type */}
                    <Label htmlFor="sleeveType">Sleeve Type</Label>
                    <Select
                      value={editForm.sleeveType || ''}
                      onValueChange={val => {
                        const selectedSleeveType = sleeveTypes.find(s => s.name === val);
                        setEditForm(prev => ({
                          ...prev,
                          sleeveType: val,
                          sleeveTypeId: selectedSleeveType?.id || 0
                        }));
                      }}
                    >
                      <SelectTrigger id="sleeveType">
                        <SelectValue placeholder="Select sleeve type" />
                      </SelectTrigger>
                      <SelectContent>
                        {sleeveTypes.map(s => (
                          <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {/* Fit Type */}
                    <Label htmlFor="fitType">Fit Type</Label>
                    <Select
                      value={editForm.fitType || ''}
                      onValueChange={val => {
                        const selectedFitType = fitTypes.find(f => f.name === val);
                        setEditForm(prev => ({
                          ...prev,
                          fitType: val,
                          fitTypeId: selectedFitType?.id || 0
                        }));
                      }}
                    >
                      <SelectTrigger id="fitType">
                        <SelectValue placeholder="Select fit type" />
                      </SelectTrigger>
                      <SelectContent>
                        {optionsLoading ? (
                          <SelectItem value="loading-fit" disabled>Loading fit types...</SelectItem>
                        ) : fitTypes.length > 0 ? (
                          fitTypes.map(f => (
                            <SelectItem key={f.name} value={f.name}>{f.name}</SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-fit-types" disabled>No fit types available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    {/* Pattern */}
                    <Label htmlFor="pattern">Pattern</Label>
                    <Select
                      value={editForm.pattern || ''}
                      onValueChange={val => {
                        const selectedPattern = patterns.find(p => p.name === val);
                        setEditForm(prev => ({
                          ...prev,
                          pattern: val,
                          patternId: selectedPattern?.id || 0
                        }));
                      }}
                    >
                      <SelectTrigger id="pattern">
                        <SelectValue placeholder="Select pattern" />
                      </SelectTrigger>
                      <SelectContent>
                        {patterns.map(p => (
                          <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Accessories Specific Fields */}
              {editForm.productType === 'accessories' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Accessory Details</h3>

                  {/* Accessory Specific Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="accessoryType">Accessory Type *</Label>
                      <Select
                        value={editForm.accessoryType || ''}
                        onValueChange={(value) => setEditForm(prev => ({ ...prev, accessoryType: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select accessory type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="watch">Watch</SelectItem>
                          <SelectItem value="sunglasses">Sunglasses</SelectItem>
                          <SelectItem value="bag">Bag</SelectItem>
                          <SelectItem value="belt">Belt</SelectItem>
                          <SelectItem value="jewelry">Jewelry</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="material">Material *</Label>
                      <Select
                        value={editForm.material || 'leather'}
                        onValueChange={(value) => setEditForm(prev => ({ ...prev, material: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="leather">Leather</SelectItem>
                          <SelectItem value="metal">Metal</SelectItem>
                          <SelectItem value="plastic">Plastic</SelectItem>
                          <SelectItem value="fabric">Fabric</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="accessoryColor">Accessory Color</Label>
                      <Input
                        id="accessoryColor"
                        name="accessoryColor"
                        value={editForm.accessoryColor || ''}
                        onChange={handleEditFormChange}
                        placeholder="e.g., black, brown, tan"
                      />
                    </div>
                    <div>
                      <Label htmlFor="warrantyPeriod">Warranty Period</Label>
                      <Input
                        id="warrantyPeriod"
                        name="warrantyPeriod"
                        value={editForm.warrantyPeriod || ''}
                        onChange={handleEditFormChange}
                        placeholder="e.g., 1 year, 2 years"
                      />
                    </div>
                    <div>
                      <Label htmlFor="sizeDetails">Size Details</Label>
                      <Input
                        id="sizeDetails"
                        name="sizeDetails"
                        value={editForm.sizeDetails || ''}
                        onChange={handleEditFormChange}
                        placeholder="e.g., 42mm diameter, XS-S-M-L"
                      />
                    </div>

                    <div>
                      <Label htmlFor="sortOrder">Sort Order</Label>
                      <Input
                        id="sortOrder"
                        name="sortOrder"
                        type="number"
                        value={editForm.sortOrder || ''}
                        onChange={handleEditFormChange}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* SEO Fields */}
                  <div className="space-y-4">
                    <h4 className="text-md font-medium text-gray-700 border-b pb-2">SEO & Meta Information</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="metaTitle">Meta Title</Label>
                        <Input
                          id="metaTitle"
                          name="metaTitle"
                          value={editForm.metaTitle || ''}
                          onChange={handleEditFormChange}
                          placeholder="SEO meta title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="metaDescription">Meta Description</Label>
                        <Input
                          id="metaDescription"
                          name="metaDescription"
                          value={editForm.metaDescription || ''}
                          onChange={handleEditFormChange}
                          placeholder="SEO meta description"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Colors and Sizes - Only for Clothing */}
              {editForm.productType === 'clothing' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Colors & Sizes</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Colors</Label>
                      <ColorPicker
                        selectedColors={editForm.colors && Array.isArray(editForm.colors) ? editForm.colors : []}
                        onColorChange={(selectedNames) => {
                          const selectedIds = colors
                            .filter(color => selectedNames.includes(color.name))
                            .map(color => color.id);

                          setEditForm(prev => ({
                            ...prev,
                            colors: selectedNames,
                            colorIds: selectedIds.join(',')
                          }));
                        }}
                        multiple={true}
                        className="mt-3"
                      />
                    </div>
                    <div>
                      <Label htmlFor="sizes">Sizes</Label>
                      <Select
                        value={editForm.sizes && Array.isArray(editForm.sizes) && editForm.sizes.length > 0 ? editForm.sizes[0] : ''}
                        onValueChange={(value) => {
                          const selectedSize = sizes.find(s => s.name === value);
                          if (selectedSize) {
                            setEditForm(prev => ({
                              ...prev,
                              sizes: [selectedSize.name],
                              sizeIds: String(selectedSize.id)
                            }));
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select size" />
                        </SelectTrigger>
                        <SelectContent>
                          {optionsLoading ? (
                            <SelectItem value="loading" disabled>Loading sizes...</SelectItem>
                          ) : sizes.length > 0 ? (
                            sizes.map((size) => (
                              <SelectItem key={size.id} value={size.name}>
                                {size.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-sizes" disabled>No sizes available</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Photo Management */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Product Photos</h3>

                {/* Existing Images */}
                {editProduct?.images && editProduct.images.length > 0 && (
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Current Photos</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {editProduct.images.map((image, index) => (
                        <div key={image.id || index} className="relative group">
                          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                            <img
                              src={getImageSource(image, editProduct.id)}
                              alt={image.altText || `Product ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleDeletePhoto(image.id)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload New Photos */}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                  disabled={editSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={editSubmitting}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {editSubmitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="py-8 text-center text-gray-500">No product data.</div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
          </DialogHeader>
          {productToDelete && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shadow-sm flex-shrink-0">
                  {productToDelete.images && productToDelete.images.length > 0 ? (
                    <img src={getImageSource(productToDelete.images[0], productToDelete.id)} alt={productToDelete.productName} className="object-cover w-full h-full" />
                  ) : (
                    <Package className="w-8 h-8 text-gray-400 m-auto" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{productToDelete.productName}</h3>
                  <p className="text-sm text-gray-600">ID: {productToDelete.id}</p>
                </div>
              </div>
              <p className="text-gray-600">
                Are you sure you want to delete this product? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDeleteDialogOpen(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete Product'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Products;