import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TextField, 
  TextAreaField, 
  FileField, 
  SwitchField 
} from '@/components/ui/FormField';
import { Plus, Image, Link, Hash, X } from 'lucide-react';

export const AddBanner = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    mobileImageUrl: '',
    linkUrl: '',
    type: '',
    status: 'active' as 'active' | 'inactive',
    position: '',
    sortOrder: 0,
    isActive: true,
    categoryId: '',
    startDate: '',
    endDate: '',
    buttonText: '',
    buttonColor: '#000000',
    altText: '',
    metaTitle: '',
    metaDescription: '',
  });
  const [categories, setCategories] = useState<{ id: string | number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    apiService.getCategories().then((cats) => setCategories(cats));
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  function isValidUrl(url: string) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      imageUrl: '',
      mobileImageUrl: '',
      linkUrl: '',
      type: '',
      status: 'active' as 'active' | 'inactive',
      position: '',
      sortOrder: 0,
      isActive: true,
      categoryId: '',
      startDate: '',
      endDate: '',
      buttonText: '',
      buttonColor: '#000000',
      altText: '',
      metaTitle: '',
      metaDescription: '',
    });
    setValidationError(null);
    setError(null);
  };

  // Validation helpers
  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.title || typeof formData.title !== 'string' || formData.title.length > 200) {
      newErrors.title = 'Title is required and must be a string ≤ 200 characters.';
    }
    if (!formData.imageUrl || typeof formData.imageUrl !== 'string' || formData.imageUrl.length > 500) {
      newErrors.imageUrl = 'Image URL is required and must be ≤ 500 characters.';
    } else {
      try {
        new URL(formData.imageUrl);
      } catch {
        newErrors.imageUrl = 'Image URL must be a valid URL.';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setValidationError(null);
    setError(null);
    setLoading(true);
    try {
      const payload = {
        ...formData,
        categoryId: formData.categoryId ? Number(formData.categoryId) : 0,
      };
      await apiService.createBanner(payload);
      resetForm();
      navigate('/admin/banners');
    } catch (err: any) {
      setError(err.message || 'Failed to add banner');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add Banner</h1>
          <p className="mt-2 text-gray-600">
            Create a new promotional banner for your website
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
          <CardTitle className="flex items-center space-x-2">
            <Image className="h-6 w-6 text-indigo-600" />
            <span>Banner Information</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Hash className="h-5 w-5 text-blue-600" />
                <span>Basic Information</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-medium mb-1">Banner Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    maxLength={200}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                  {errors.title && <div className="text-red-500 text-sm mt-1">{errors.title}</div>}
                </div>
                <TextField label="Description" value={formData.description} onChange={v => handleInputChange('description', v)} />
                <div>
                  <label className="block font-medium mb-1">Image URL *</label>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                    maxLength={500}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                  {errors.imageUrl && <div className="text-red-500 text-sm mt-1">{errors.imageUrl}</div>}
                  {formData.imageUrl && !errors.imageUrl && (
                    <img src={formData.imageUrl} alt="Preview" className="mt-2 h-24 rounded border object-contain" />
                  )}
                </div>
                <TextField label="Mobile Banner Image URL" value={formData.mobileImageUrl} onChange={v => handleInputChange('mobileImageUrl', v)} placeholder="https://example.com/mobile-banner.jpg" />
                <TextField label="Link URL" value={formData.linkUrl} onChange={v => handleInputChange('linkUrl', v)} />
                <TextField label="Button Text" value={formData.buttonText} onChange={v => handleInputChange('buttonText', v)} />
                <TextField label="Alt Text" value={formData.altText} onChange={v => handleInputChange('altText', v)} />
                <TextField label="Meta Title" value={formData.metaTitle} onChange={v => handleInputChange('metaTitle', v)} />
                <TextField label="Meta Description" value={formData.metaDescription} onChange={v => handleInputChange('metaDescription', v)} />
                <TextField label="Sort Order" type="number" value={String(formData.sortOrder)} onChange={v => handleInputChange('sortOrder', v)} />
                <div>
                  <label className="block text-sm font-medium mb-1">Button Color</label>
                  <input type="color" value={formData.buttonColor} onChange={e => handleInputChange('buttonColor', e.target.value)} className="w-12 h-8 p-0 border-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Date</label>
                  <input type="date" value={formData.startDate} onChange={e => handleInputChange('startDate', e.target.value)} className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Date</label>
                  <input type="date" value={formData.endDate} onChange={e => handleInputChange('endDate', e.target.value)} className="w-full border rounded px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select value={formData.type} onChange={e => handleInputChange('type', e.target.value)} className="w-full border rounded px-3 py-2">
                    <option value="">Select type</option>
                    <option value="hero">Hero</option>
                    <option value="sidebar">Sidebar</option>
                    <option value="popup">Popup</option>
                    <option value="footer">Footer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                    className="w-full border rounded px-3 py-2"
                    required
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={formData.categoryId} onChange={e => handleInputChange('categoryId', e.target.value)} className="w-full border rounded px-3 py-2">
                    <option value="">Select category</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
                <TextField label="Position" value={formData.position} onChange={v => handleInputChange('position', v)} />
                <SwitchField label="Active Status" checked={formData.isActive} onCheckedChange={checked => handleInputChange('isActive', checked)} />
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Link className="h-5 w-5 text-purple-600" />
                <span>Banner Preview</span>
              </h3>
              
              <Card className="bg-gradient-to-r from-indigo-100 to-purple-100 border-2 border-dashed border-indigo-300">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {formData.imageUrl && (
                      <div className="text-center">
                        <img
                          src={formData.imageUrl}
                          alt="Banner preview"
                          className="max-w-full h-auto max-h-32 mx-auto rounded-lg"
                        />
                      </div>
                    )}
                    <div className="text-center space-y-2">
                      <div className="text-xl font-bold text-indigo-900">
                        {formData.title || 'Banner Title'}
                      </div>
                      {formData.description && (
                        <div className="text-sm text-indigo-700">
                          {formData.description}
                        </div>
                      )}
                      <div className="text-xs text-indigo-600">
                        Position: {formData.position}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={loading}
                className="min-w-[120px]"
              >
                Reset
              </Button>
              <Button
                type="submit"
                disabled={loading || !formData.title.trim() || !formData.imageUrl.trim() || Object.keys(errors).length > 0}
                className="min-w-[120px] bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Plus className="h-4 w-4" />
                    <span>Create Banner</span>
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
