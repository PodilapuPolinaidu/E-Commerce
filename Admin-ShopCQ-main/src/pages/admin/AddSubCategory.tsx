import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const AddSubCategory = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    gender: 'UNISEX',
    description: '',
        isActive: true
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories', {
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await response.json();
                setCategories(Array.isArray(data) ? data : data?.data || []);
            } catch (error) {
                console.error('Failed to fetch categories:', error);
            } finally {
                setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
        
        if (!formData.name || !formData.categoryId) {
            alert('Name and Category are required');
            return;
        }

        setSubmitting(true);
        try {
            // Only send the required fields that the API expects
    const payload = {
      name: formData.name.trim(),
                categoryId: parseInt(formData.categoryId),
      gender: formData.gender,
                description: formData.description.trim(),
                isActive: formData.isActive
            };
            
            console.log('🔍 Sending subcategory payload:', payload);
            
            await fetch('/api/categories/subcategories', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            
            alert('Subcategory created successfully!');
            navigate('/admin/subcategories');
        } catch (error) {
            console.error('Failed to create subcategory:', error);
            alert('Failed to create subcategory. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleChange = (field: string, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600 mx-auto mb-4"></div>
                    <div className="text-xl font-semibold text-gray-700">Loading categories...</div>
                </div>
            </div>
        );
    }

  return (
        <div className="max-w-4xl mx-auto w-full p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Button
                        variant="outline"
                        onClick={() => navigate('/admin/subcategories')}
                        className="flex items-center space-x-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back to Sub Categories</span>
                    </Button>
                </div>
    <div>
                    <h1 className="text-2xl font-bold text-pink-600">Create New Sub Category</h1>
                    <p className="text-gray-600">Add a new subcategory to your catalog</p>
                </div>
      </div>

            {/* Form */}
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="text-lg font-semibold text-gray-900">Sub Category Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name */}
                        <div>
                            <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                                Name *
                            </Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                placeholder="e.g., trouser, sunglasses, watches"
                                className="mt-1"
                                required
                            />
        </div>

                        {/* Parent Category */}
            <div>
                            <Label htmlFor="categoryId" className="text-sm font-medium text-gray-700">
                                Parent Category *
                            </Label>
              <Select
                value={formData.categoryId}
                                onValueChange={(value) => handleChange('categoryId', value)}
              >
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder="Select a parent category" />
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

                        {/* Gender */}
            <div>
                            <Label htmlFor="gender" className="text-sm font-medium text-gray-700">
                                Gender
                            </Label>
              <Select
                value={formData.gender}
                                onValueChange={(value) => handleChange('gender', value)}
              >
                                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MEN">Men</SelectItem>
                  <SelectItem value="WOMEN">Women</SelectItem>
                  <SelectItem value="UNISEX">Unisex</SelectItem>
                  <SelectItem value="KIDS">Kids</SelectItem>
                </SelectContent>
              </Select>
            </div>

                        {/* Description */}
            <div>
                            <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                                Description
                            </Label>
                            <Textarea
              id="description"
              value={formData.description}
                                onChange={(e) => handleChange('description', e.target.value)}
                                placeholder="Describe this subcategory..."
                                rows={4}
                                className="mt-1"
            />
          </div>

                        {/* Active Status */}
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="isActive"
                                checked={formData.isActive}
                                onCheckedChange={(checked) => handleChange('isActive', checked)}
                            />
                            <Label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                                Active
                            </Label>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex justify-end space-x-3 pt-6 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate('/admin/subcategories')}
                                disabled={submitting}
                            >
                                Cancel
            </Button>
                            <Button
                                type="submit"
                                disabled={submitting || !formData.name || !formData.categoryId}
                                className="bg-pink-500 hover:bg-pink-600"
                            >
                                <Save className="h-4 w-4 mr-2" />
                                {submitting ? 'Creating...' : 'Create Sub Category'}
            </Button>
          </div>
        </form>
                </CardContent>
      </Card>
    </div>
  );
};
