import React, { useState } from 'react';
import { useCreateCoupon } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TextField, 
  TextAreaField, 
  SelectField, 
  SwitchField 
} from '@/components/ui/FormField';
import { Plus, Tag, Calendar, DollarSign, Percent, Hash } from 'lucide-react';
import { toast } from 'sonner';

export const AddCoupon = () => {
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '',
    minAmount: '',
    maxDiscount: '',
    usageLimit: '',
    validFrom: '',
    validUntil: '',
    isActive: true,
  });

  const { execute: createCoupon, loading, error } = useCreateCoupon();

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: '',
      minAmount: '',
      maxDiscount: '',
      usageLimit: '',
      validFrom: '',
      validUntil: '',
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      code: formData.code.toUpperCase(),
      description: formData.description,
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      minAmount: formData.minAmount ? parseFloat(formData.minAmount) : undefined,
      maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : undefined,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
      validFrom: formData.validFrom,
      validUntil: formData.validUntil,
      isActive: formData.isActive,
    };

    try {
      const result = await createCoupon(payload);
      if (result) {
        resetForm();
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        toast.error('Authentication required to create coupons');
      } else {
        console.error('Failed to create coupon:', error);
      }
    }
  };

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    handleInputChange('code', result);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Add Coupon</h1>
          <p className="mt-2 text-gray-600">
            Create a new discount coupon for your customers
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
          <CardTitle className="flex items-center space-x-2">
            <Tag className="h-6 w-6 text-purple-600" />
            <span>Coupon Information</span>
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
                <div className="space-y-2">
                  <TextField
                    label="Coupon Code"
                    value={formData.code}
                    onChange={(value) => handleInputChange('code', value.toUpperCase())}
                    placeholder="Enter coupon code"
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={generateRandomCode}
                    className="text-xs"
                  >
                    Generate Random Code
                  </Button>
                </div>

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
                placeholder="Enter coupon description (optional)"
                rows={3}
              />
            </div>

            {/* Discount Configuration */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span>Discount Configuration</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectField
                  label="Discount Type"
                  value={formData.discountType}
                  onValueChange={(value) => handleInputChange('discountType', value as 'percentage' | 'fixed')}
                  options={[
                    { value: 'percentage', label: 'Percentage (%)' },
                    { value: 'fixed', label: 'Fixed Amount ($)' }
                  ]}
                  required
                />

                <TextField
                  label={formData.discountType === 'percentage' ? 'Discount Percentage' : 'Discount Amount'}
                  value={formData.discountValue}
                  onChange={(value) => handleInputChange('discountValue', value)}
                  placeholder={formData.discountType === 'percentage' ? '10' : '50.00'}
                  type="number"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  label="Minimum Order Amount"
                  value={formData.minAmount}
                  onChange={(value) => handleInputChange('minAmount', value)}
                  placeholder="0.00 (optional)"
                  type="number"
                />

                {formData.discountType === 'percentage' && (
                  <TextField
                    label="Maximum Discount Amount"
                    value={formData.maxDiscount}
                    onChange={(value) => handleInputChange('maxDiscount', value)}
                    placeholder="100.00 (optional)"
                    type="number"
                  />
                )}
              </div>

              <TextField
                label="Usage Limit"
                value={formData.usageLimit}
                onChange={(value) => handleInputChange('usageLimit', value)}
                placeholder="100 (optional)"
                type="number"
              />
            </div>

            {/* Validity Period */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-orange-600" />
                <span>Validity Period</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  label="Valid From"
                  value={formData.validFrom}
                  onChange={(value) => handleInputChange('validFrom', value)}
                  type="datetime-local"
                  required
                />

                <TextField
                  label="Valid Until"
                  value={formData.validUntil}
                  onChange={(value) => handleInputChange('validUntil', value)}
                  type="datetime-local"
                  required
                />
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Tag className="h-5 w-5 text-purple-600" />
                <span>Coupon Preview</span>
              </h3>
              
              <Card className="bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-dashed border-purple-300">
                <CardContent className="p-6">
                  <div className="text-center space-y-2">
                    <div className="text-2xl font-bold text-purple-900">
                      {formData.code || 'COUPONCODE'}
                    </div>
                    <div className="text-sm text-purple-700">
                      {formData.discountType === 'percentage' 
                        ? `${formData.discountValue || '10'}% OFF`
                        : `$${formData.discountValue || '50'} OFF`
                      }
                    </div>
                    {formData.description && (
                      <div className="text-xs text-purple-600">
                        {formData.description}
                      </div>
                    )}
                    {formData.minAmount && (
                      <div className="text-xs text-purple-600">
                        Min. order: ${formData.minAmount}
                      </div>
                    )}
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
                disabled={loading || !formData.code.trim() || !formData.discountValue || !formData.validFrom || !formData.validUntil}
                className="min-w-[120px] bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Plus className="h-4 w-4" />
                    <span>Create Coupon</span>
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
