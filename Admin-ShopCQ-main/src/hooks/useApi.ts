import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { apiService } from '@/lib/api';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: any[]) => Promise<T | null>;
  reset: () => void;
}

export function useApi<T>(
  apiFunction: (...args: any[]) => Promise<T>,
  options?: {
    onSuccess?: (data: T) => void;
    onError?: (error: string) => void;
    showSuccessToast?: boolean;
    showErrorToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
): UseApiReturn<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(
    async (...args: any[]): Promise<T | null> => {
      setState(prev => ({ ...prev, loading: true, error: null }));

      try {
        const result = await apiFunction(...args);
        setState({ data: result, loading: false, error: null });

        if (options?.showSuccessToast !== false) {
          toast.success(options?.successMessage || 'Operation completed successfully!');
        }

        options?.onSuccess?.(result);
        return result;
      } catch (error: any) {
        const errorMessage = 
          options?.errorMessage || 
          error.response?.data?.message || 
          error.message || 
          'An error occurred';

        setState({ data: null, loading: false, error: errorMessage });

        if (options?.showErrorToast !== false) {
          toast.error(errorMessage);
        }

        options?.onError?.(errorMessage);
        return null;
      }
    },
    [apiFunction, options]
  );

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return {
    ...state,
    execute,
    reset,
  };
}

// Specific hooks for common operations
export function useCreateCategory() {
  return useApi(apiService.createCategory, {
    successMessage: 'Category created successfully!',
    errorMessage: 'Failed to create category',
  });
}

export function useUpdateCategory() {
  return useApi(
    ({ id, data }: { id: string; data: FormData }) => apiService.updateCategory(id, data),
    {
      successMessage: 'Category updated successfully!',
      errorMessage: 'Failed to update category',
    }
  );
}

export function useDeleteCategory() {
  return useApi(apiService.deleteCategory, {
    successMessage: 'Category deleted successfully!',
    errorMessage: 'Failed to delete category',
  });
}

export function useCreateProduct() {
  return useApi(apiService.createProduct, {
    successMessage: 'Product created successfully!',
    errorMessage: 'Failed to create product',
  });
}

export function useUpdateProduct() {
  return useApi(
    ({ id, data }: { id: string; data: FormData }) => apiService.updateProduct(id, data),
    {
      successMessage: 'Product updated successfully!',
      errorMessage: 'Failed to update product',
    }
  );
}

export function useDeleteProduct() {
  return useApi(apiService.deleteProduct, {
    successMessage: 'Product deleted successfully!',
    errorMessage: 'Failed to delete product',
  });
}

export function useCreateCoupon() {
  return useApi(apiService.createCoupon, {
    successMessage: 'Coupon created successfully!',
    errorMessage: 'Failed to create coupon',
  });
}

export function useUpdateCoupon() {
  return useApi(
    ({ id, data }: { id: string; data: any }) => apiService.updateCoupon(id, data),
    {
      successMessage: 'Coupon updated successfully!',
      errorMessage: 'Failed to update coupon',
    }
  );
}

export function useDeleteCoupon() {
  return useApi(apiService.deleteCoupon, {
    successMessage: 'Coupon deleted successfully!',
    errorMessage: 'Failed to delete coupon',
  });
}

export function useCreateBanner() {
  return useApi(apiService.createBanner, {
    successMessage: 'Banner created successfully!',
    errorMessage: 'Failed to create banner',
  });
}

export function useUpdateBanner() {
  return useApi(
    ({ id, data }: { id: string; data: FormData }) => apiService.updateBanner(id, data),
    {
      successMessage: 'Banner updated successfully!',
      errorMessage: 'Failed to update banner',
    }
  );
}

export function useDeleteBanner() {
  return useApi(apiService.deleteBanner, {
    successMessage: 'Banner deleted successfully!',
    errorMessage: 'Failed to delete banner',
  });
}

export function useCreateMaterial() {
  return useApi(apiService.createMaterial, {
    successMessage: 'Material created successfully!',
    errorMessage: 'Failed to create material',
  });
}

export function useUpdateMaterial() {
  return useApi(
    ({ id, data }: { id: string; data: any }) => apiService.updateMaterial(id, data),
    {
      successMessage: 'Material updated successfully!',
      errorMessage: 'Failed to update material',
    }
  );
}

export function useDeleteMaterial() {
  return useApi(apiService.deleteMaterial, {
    successMessage: 'Material deleted successfully!',
    errorMessage: 'Failed to delete material',
  });
}

export function useCreateSubCategory() {
  return useApi(apiService.createSubCategory, {
    successMessage: 'Subcategory created successfully!',
    errorMessage: 'Failed to create subcategory',
  });
} 