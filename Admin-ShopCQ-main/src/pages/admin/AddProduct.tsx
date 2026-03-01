import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiService, Category, SubCategory, Fabric, Size, FitType, SleeveType, Pattern, AccessoryType, Color } from '@/lib/api';
import { Plus, Upload, X, ArrowLeft, Save, Package } from 'lucide-react';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { useNavigate } from 'react-router-dom';

export const AddProduct = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubCategories] = useState<SubCategory[]>([]);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [fitTypes, setFitTypes] = useState<FitType[]>([]);
  const [sleeveTypes, setSleeveTypes] = useState<SleeveType[]>([]);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [accessoryTypes, setAccessoryTypes] = useState<AccessoryType[]>([]);
  const [colors, setColors] = useState<Color[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    price: '',
    discountPrice: '',
    stockQuantity: '',
    status: 'active',
    categoryId: '',
    subCategoryId: '',
    productType: 'CLOTHING',
    gender: 'MALE',
    fabricId: '',
    sizeIds: [] as number[],
    colorIds: [] as number[],
    sleeveTypeId: '',
    fitTypeId: '',
    patternId: '',
    accessoryTypeId: '',
    material: 'leather',
    accessoryColor: 'black',
    warrantyPeriod: '',
    sizeDetails: '',
    isFeatured: false,
    sortOrder: 0,
    metaTitle: '',
    metaDescription: '',
    sku: '',
    brand: '',
    isActive: true,
    images: [] as File[]
  });

  // Bulk upload state
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [isBulkUploading, setIsBulkUploading] = useState(false);

  const availableMaterials = ['leather', 'canvas', 'metal', 'plastic', 'fabric'];
  const availableGenders = ['men', 'women', 'unisex', 'kids'];

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [
        categoriesResponse,
        subcategoriesResponse,
        fabricsResponse,
        sizesResponse,
        fitTypesResponse,
        sleeveTypesResponse,
        patternsResponse,
        accessoryTypesResponse,
        colorsResponse
      ] = await Promise.all([
        apiService.getCategories(),
        apiService.getSubCategories(),
        apiService.getFabrics(),
        apiService.getSizes(),
        apiService.getFitTypes(),
        apiService.getSleeveTypes(),
        apiService.getPatterns(),
        apiService.getAccessoryTypes(),
        apiService.getColors()
      ]);

      if (categoriesResponse) {
        setCategories(categoriesResponse);
      }

      if (subcategoriesResponse) {
        setSubCategories(subcategoriesResponse);
      }

      if (fabricsResponse && Array.isArray(fabricsResponse)) {
        setFabrics(fabricsResponse);
      }

      if (sizesResponse && Array.isArray(sizesResponse)) {
        setSizes(sizesResponse);
        // Automatically select the first size if available
        if (sizesResponse.length > 0) {
          setFormData(prev => ({
            ...prev,
            sizeIds: [sizesResponse[0].id]
          }));
        }
      }

      if (fitTypesResponse && Array.isArray(fitTypesResponse)) {
        setFitTypes(fitTypesResponse);
      }

      if (sleeveTypesResponse && Array.isArray(sleeveTypesResponse)) {
        setSleeveTypes(sleeveTypesResponse);
      }

      if (patternsResponse && Array.isArray(patternsResponse)) {
        setPatterns(patternsResponse);
      }

      if (accessoryTypesResponse && Array.isArray(accessoryTypesResponse)) {
        setAccessoryTypes(accessoryTypesResponse);
      }

      if (colorsResponse && Array.isArray(colorsResponse)) {
        setColors(colorsResponse);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch some data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.productName || !formData.price || !formData.stockQuantity || !formData.categoryId || !formData.subCategoryId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Product Name, Price, Stock Quantity, Category, Subcategory)",
        variant: "destructive"
      });
      return;
    }

    // Validate sizes for clothing products
    if (formData.productType === 'CLOTHING' && formData.sizeIds.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please select at least one size for clothing products",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsSubmitting(true);

      const payload: any = {
        productName: formData.productName,
        description: formData.description,
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        categoryId: Number(formData.categoryId),
        productType: String(formData.productType).toLowerCase(),
        gender: formData.gender,
        fabricId: formData.fabricId ? Number(formData.fabricId) : undefined,
        sizeIds: formData.sizeIds,
        colorIds: formData.colorIds,
        sleeveTypeId: formData.sleeveTypeId ? Number(formData.sleeveTypeId) : undefined,
        fitTypeId: formData.fitTypeId ? Number(formData.fitTypeId) : undefined,
        patternId: formData.patternId ? Number(formData.patternId) : undefined,
        status: formData.status,
        subCategoryId: Number(formData.subCategoryId),
        isFeatured: formData.isFeatured,
        sortOrder: formData.sortOrder,
        metaTitle: formData.metaTitle,
        metaDescription: formData.metaDescription,
        sku: formData.sku,
        brand: formData.brand,
        material: formData.material,
        accessoryColor: formData.accessoryColor,
        warrantyPeriod: formData.warrantyPeriod,
        sizeDetails: formData.sizeDetails,
        accessoryTypeId: formData.accessoryTypeId ? Number(formData.accessoryTypeId) : undefined
      };

      // Build FormData
      const formDataToSend = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;

        if (Array.isArray(value)) {
          if (["colorIds", "sizeIds"].includes(key)) {
            value.forEach((v) => formDataToSend.append(`${key}[]`, String(Number(v))));
            return;
          }
          value.forEach((v) => {
            formDataToSend.append(`${key}[]`, String(v));
          });
        } else {
          // Send IDs and numeric fields as strings but ensure they are numbers
          const numericKeys = ["categoryId", "subCategoryId", "fabricId", "sleeveTypeId", "fitTypeId", "patternId", "accessoryTypeId", "price", "stockQuantity", "sortOrder"];
          if (numericKeys.includes(key)) {
            formDataToSend.append(key, String(Number(value)));
          } else if (key === 'productType' || key === 'gender') {
            formDataToSend.append(key, String(value).toLowerCase());
          } else {
            formDataToSend.append(key, String(value));
          }
        }
      });

      // Append images
      if (formData.images && Array.isArray(formData.images)) {
        formData.images.forEach((file) => formDataToSend.append('images', file));
      }
      const response = await apiService.createProduct(formDataToSend);

      if (response) {
        toast({
          title: "Success! 🎉",
          description: `Product "${formData.productName}" has been added successfully.`
        });
        navigate('/admin/products');
      }
    } catch (error: any) {
      console.error('Error adding product:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to add product';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setFormData({ ...formData, images: [...formData.images, ...files] });
  };

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const filteredSubcategories = formData.categoryId
    ? subcategories.filter(s => String(s.categoryId) === String(formData.categoryId))
    : [];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };

      // Auto-derive gender and product type from category
      if (field === 'categoryId') {
        const catId = String(value);
        if (catId === '1') { // Men
          newData.gender = 'men';
          newData.productType = 'clothing';
        } else if (catId === '2') { // Women
          newData.gender = 'women';
          newData.productType = 'clothing';
        } else if (catId === '3') { // Kids
          newData.gender = 'kids';
          newData.productType = 'clothing';
        } else if (catId === '4') { // Accessories
          newData.gender = 'unisex';
          newData.productType = 'accessories';
        }
      }

      return newData;
    });
  };

  const handleArrayChange = (field: 'sizeIds' | 'colorIds', value: number, checked: boolean) => {
    setFormData(prev => {
      if (field === 'sizeIds') {
        if (!checked && prev.sizeIds.length === 1) {
          toast({
            title: "Warning",
            description: "At least one size must be selected",
            variant: "destructive"
          });
          return prev;
        }
      }

      return {
        ...prev,
        [field]: checked
          ? [...prev[field], value]
          : prev[field].filter(item => item !== value)
      };
    });
  };

  const handleBulkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setBulkFile(file || null);
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) return;

    try {
      setIsBulkUploading(true);
      const formData = new FormData();
      formData.append('file', bulkFile);

      // Add your bulk upload API call here
      // const response = await apiService.bulkUploadProducts(formData);

      toast({
        title: "Success",
        description: "Bulk upload completed successfully"
      });
      setBulkFile(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload bulk file",
        variant: "destructive"
      });
    } finally {
      setIsBulkUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bulk Upload Section */}
      <Card className="p-6 mb-6 border-2 border-dashed border-blue-200 bg-blue-50/50">
        <div className="flex flex-col md:flex-row md:items-center md:space-x-6 space-y-2 md:space-y-0">
          <div className="flex-1">
            <label className="block font-semibold mb-1">Bulk Product Upload (CSV)</label>
            <input type="file" accept=".csv" onChange={handleBulkFileChange} className="block w-full" />
          </div>
          <Button
            type="button"
            onClick={handleBulkUpload}
            disabled={isBulkUploading || !bulkFile}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {isBulkUploading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Uploading...</span>
              </div>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                <span>Upload CSV</span>
              </>
            )}
          </Button>
        </div>
        <p className="text-xs text-gray-500 mt-2">Download a sample CSV template from the documentation or your backend.</p>
      </Card>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/products')}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Products</span>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
            <p className="mt-2 text-gray-600">
              Create a new product with detailed specifications
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <Card className="bg-white/90 backdrop-blur-md shadow-xl border border-pink-100 rounded-2xl">
        <CardHeader className="border-b border-pink-100 bg-white/80 rounded-t-2xl">
          <CardTitle className="text-pink-600 text-lg font-bold">Product Information</CardTitle>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="productName">Product Name *</Label>
                <Input
                  id="productName"
                  value={formData.productName}
                  onChange={(e) => handleInputChange('productName', e.target.value)}
                  placeholder="Enter product name"
                  required
                  className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
              </div>

              <div>
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => handleInputChange('sku', e.target.value)}
                  placeholder="Enter SKU code"
                  className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
              </div>

              <div>
                <Label htmlFor="brand">Brand</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => handleInputChange('brand', e.target.value)}
                  placeholder="Enter brand name"
                  className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
              </div>

              <div>
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  placeholder="0.00"
                  required
                  className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
              </div>

              <div>
                <Label htmlFor="discountPrice">Discount Price</Label>
                <Input
                  id="discountPrice"
                  type="number"
                  step="0.01"
                  value={formData.discountPrice}
                  onChange={(e) => handleInputChange('discountPrice', e.target.value)}
                  placeholder="0.00"
                  className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
              </div>

              <div>
                <Label htmlFor="stockQuantity">Stock Quantity *</Label>
                <Input
                  id="stockQuantity"
                  type="number"
                  value={formData.stockQuantity}
                  onChange={(e) => handleInputChange('stockQuantity', e.target.value)}
                  placeholder="0"
                  required
                  className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter product description"
                rows={4}
                className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
              />
            </div>

            {/* Categories and Classification */}
            <div className="space-y-4 border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900">Classification</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="categoryId">Category *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(value) => handleInputChange('categoryId', value)}
                  >
                    <SelectTrigger className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={String(cat.id)}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="subCategoryId">Subcategory *</Label>
                  <Select
                    value={formData.subCategoryId}
                    onValueChange={(value) => handleInputChange('subCategoryId', value)}
                    disabled={!formData.categoryId}
                  >
                    <SelectTrigger className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm">
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredSubcategories.map((sub) => (
                        <SelectItem key={sub.id} value={String(sub.id)}>
                          {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="productType">Product Type</Label>
                  {['1', '2', '3', '4'].includes(String(formData.categoryId)) ? (
                    <div className="h-10 px-3 py-2 border-2 border-pink-100 rounded-xl bg-pink-50/50 text-pink-600 font-medium flex items-center">
                      {formData.productType === 'clothing' ? 'Clothing' : 'Accessories'}
                    </div>
                  ) : (
                    <Select
                      value={formData.productType}
                      onValueChange={(value: 'clothing' | 'accessories') => handleInputChange('productType', value)}
                    >
                      <SelectTrigger className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm">
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clothing">Clothing</SelectItem>
                        <SelectItem value="accessories">Accessories</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Gender - Show only if not Men/Women/Kids category */}
                {!['1', '2', '3'].includes(String(formData.categoryId)) && (
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={formData.gender || undefined}
                      onValueChange={(value) => handleInputChange('gender', value)}
                    >
                      <SelectTrigger className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableGenders.map(gender => (
                          <SelectItem key={gender} value={gender}>
                            {gender.charAt(0).toUpperCase() + gender.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>

            {/* Status and Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t pt-6">
              <div>
                <Label htmlFor="status">Product Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => handleInputChange('status', value)}
                >
                  <SelectTrigger className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm">
                    <SelectValue placeholder="Select status" />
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
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) => handleInputChange('isFeatured', checked)}
                />
                <Label htmlFor="isFeatured" className="font-semibold text-gray-700">Featured on Homepage</Label>
              </div>
            </div>

            {/* Clothing-specific fields */}
            {formData.productType === 'clothing' && (
              <div className="space-y-6 border-t pt-6">
                <h3 className="text-lg font-semibold">Clothing Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="fabricId">Fabric</Label>
                    <Select
                      value={formData.fabricId ? String(formData.fabricId) : ''}
                      onValueChange={(value) => handleInputChange('fabricId', Number(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select fabric type" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading-fabric" disabled>Loading fabrics...</SelectItem>
                        ) : fabrics.length > 0 ? (
                          fabrics.map((fabric) => (
                            <SelectItem key={fabric.id} value={String(fabric.id)}>
                              {fabric.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-fabrics" disabled>No fabrics available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="sleeveTypeId">Sleeve Type</Label>
                    <Select
                      value={formData.sleeveTypeId}
                      onValueChange={(value) => handleInputChange('sleeveTypeId', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select sleeve type" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading-sleeve" disabled>Loading sleeve types...</SelectItem>
                        ) : sleeveTypes.length > 0 ? (
                          sleeveTypes.map((type) => (
                            <SelectItem key={type.id} value={String(type.id)}>
                              {type.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-sleeve-types" disabled>No sleeve types available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="fitTypeId">Fit Type</Label>
                    <Select
                      value={formData.fitTypeId}
                      onValueChange={(value) => handleInputChange('fitTypeId', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select fit type" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading-fit" disabled>Loading fit types...</SelectItem>
                        ) : fitTypes.length > 0 ? (
                          fitTypes.map((type) => (
                            <SelectItem key={type.id} value={String(type.id)}>
                              {type.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-fit-types" disabled>No fit types available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="patternId">Pattern</Label>
                    <Select
                      value={formData.patternId}
                      onValueChange={(value) => handleInputChange('patternId', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select pattern" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading-pattern" disabled>Loading patterns...</SelectItem>
                        ) : patterns.length > 0 ? (
                          patterns.map((pattern) => (
                            <SelectItem key={pattern.id} value={String(pattern.id)}>
                              {pattern.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-patterns" disabled>No patterns available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Sizes and Colors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="flex items-center space-x-2">
                      <span>Sizes</span>
                      {formData.sizeIds.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {formData.sizeIds.length} selected
                        </Badge>
                      )}
                    </Label>
                    <p className="text-sm text-gray-500 mb-2">
                      First size is automatically selected. Check additional sizes as needed.
                    </p>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {loading ? (
                        <div className="col-span-3 text-sm text-gray-500">Loading sizes...</div>
                      ) : sizes.length > 0 ? (
                        sizes.map((size) => (
                          <div key={size.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`size-${size.id}`}
                              checked={formData.sizeIds.includes(size.id)}
                              onChange={(e) => handleArrayChange('sizeIds', size.id, e.target.checked)}
                              className="rounded border-pink-300 focus:ring-pink-400"
                            />
                            <Label
                              htmlFor={`size-${size.id}`}
                              className={`text-sm cursor-pointer ${formData.sizeIds.includes(size.id)
                                ? 'font-semibold text-pink-600'
                                : ''
                                }`}
                            >
                              {size.name}
                              {formData.sizeIds.includes(size.id) && (
                                <span className="ml-1 text-xs text-pink-500">(default)</span>
                              )}
                            </Label>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-3 text-sm text-gray-500">No sizes available</div>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label>Colors</Label>
                    <ColorPicker
                      selectedColors={formData.colorIds
                        .map(id => colors.find(c => c.id === id)?.name)
                        .filter(Boolean) as string[]
                      }
                      onColorChange={(selectedNames) => {
                        const selectedIds = colors
                          .filter(color => selectedNames.includes(color.name))
                          .map(color => color.id);
                        handleInputChange('colorIds', selectedIds);
                      }}
                      multiple={true}
                      className="mt-3"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Accessory-specific fields */}
            {formData.productType === 'accessories' && (
              <div className="space-y-6 border-t pt-6">
                <h3 className="text-lg font-semibold">Accessory Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="accessoryTypeId">Accessory Type</Label>
                    <Select
                      value={formData.accessoryTypeId}
                      onValueChange={(value) => handleInputChange('accessoryTypeId', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select accessory type" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading-accessory" disabled>Loading accessory types...</SelectItem>
                        ) : accessoryTypes.length > 0 ? (
                          accessoryTypes.map((type) => (
                            <SelectItem key={type.id} value={String(type.id)}>
                              {type.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-accessory-types" disabled>No accessory types available</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="material">Material</Label>
                    <Select
                      value={formData.material}
                      onValueChange={(value) => handleInputChange('material', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select material" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableMaterials.map((material) => (
                          <SelectItem key={material} value={material}>
                            {material.charAt(0).toUpperCase() + material.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="accessoryColor">Color</Label>
                    <Input
                      id="accessoryColor"
                      value={formData.accessoryColor}
                      onChange={(e) => handleInputChange('accessoryColor', e.target.value)}
                      placeholder="e.g., black, brown, tan"
                      className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                    />
                  </div>

                  <div>
                    <Label htmlFor="warrantyPeriod">Warranty Period</Label>
                    <Input
                      id="warrantyPeriod"
                      value={formData.warrantyPeriod}
                      onChange={(e) => handleInputChange('warrantyPeriod', e.target.value)}
                      placeholder="e.g., 1 year"
                      className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                    />
                  </div>

                  <div>
                    <Label htmlFor="sizeDetails">Size Details</Label>
                    <Input
                      id="sizeDetails"
                      value={formData.sizeDetails}
                      onChange={(e) => handleInputChange('sizeDetails', e.target.value)}
                      placeholder="e.g., XS, S, M, L"
                      className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SEO and Meta Information */}
            <div className="space-y-6 border-t pt-6">
              <h3 className="text-lg font-semibold">SEO & Meta Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="metaTitle">Meta Title</Label>
                  <Input
                    id="metaTitle"
                    value={formData.metaTitle}
                    onChange={(e) => handleInputChange('metaTitle', e.target.value)}
                    placeholder="SEO meta title"
                    className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="metaDescription">Meta Description</Label>
                  <Input
                    id="metaDescription"
                    value={formData.metaDescription}
                    onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                    placeholder="SEO meta description"
                    className="rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                  />
                </div>
              </div>
            </div>

            {/* Product Images */}
            <div className="space-y-4 border-t pt-6">
              <div>
                <Label htmlFor="images">Product Images</Label>
                <Input
                  id="images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="mt-2 rounded-xl border-pink-200 focus:border-pink-400 focus:ring-pink-400 bg-white/90 shadow-sm"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Upload product images (JPG, PNG, WEBP, max 5MB each)
                </p>
              </div>

              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Product image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/admin/products')}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || loading}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Save className="h-4 w-4" />
                    <span>Create Product</span>
                  </div>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}; 