import React, { useState } from 'react';
import { useCreateCategory } from '@/hooks/useApi';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TextField, TextAreaField, SwitchField } from "@/components/ui/FormField";
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

export const AddCategory = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
  });

  const { execute: createCategory, loading, error } = useCreateCategory();

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure name is a string and not empty
    if (!formData.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    
    // Send JSON data instead of FormData
    const categoryData = {
      name: formData.name.trim(),
      description: formData.description || '',
      isActive: formData.isActive
    };

    // Debug: Log what we're sending
    console.log('Sending category data:', categoryData);

    const result = await createCategory(categoryData);
    if (result) {
      resetForm();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add Category</h1>
          <p className="mt-2 text-gray-600">
            Create a new product category to organize your products
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="bg-white/90 backdrop-blur-md shadow-xl border border-pink-100 rounded-2xl">
        <CardHeader className="border-b border-pink-100 bg-white/80 rounded-t-2xl">
          <CardTitle className="text-pink-600 text-lg font-bold">Category Information</CardTitle>
        </CardHeader>
        
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextField
                label="Category Name"
                value={formData.name}
                onChange={(value) => handleInputChange('name', value)}
                placeholder="Enter category name"
                required
                error={error}
              />

              <div className="flex items-end">
                <SwitchField
                  label="Active Status"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                />
              </div>
            </div>

            <TextAreaField
              label="Description"
              value={formData.description}
              onChange={(value) => handleInputChange('description', value)}
              placeholder="Enter category description (optional)"
              rows={4}
            />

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
                disabled={loading || !formData.name.trim()}
                className="min-w-[120px] bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Plus className="h-4 w-4" />
                    <span>Create Category</span>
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
