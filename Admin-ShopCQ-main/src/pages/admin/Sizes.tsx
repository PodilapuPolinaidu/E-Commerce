import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus, Search, RefreshCw } from 'lucide-react';
import { apiService, Size } from '@/lib/api';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const defaultSizeForm = {
  name: '',
  description: '',
  isActive: true,
};

type SizeForm = Omit<Size, 'id' | 'createdAt' | 'updatedAt'>;

export const Sizes = () => {
  const [sizes, setSizes] = useState<Size[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | 'add' | null>(null);
  const [form, setForm] = useState<SizeForm>(defaultSizeForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const fetchSizes = async () => {
    try {
      setLoading(true);
      const data = await apiService.getSizes();
      setSizes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSizes();
  }, []);

  // Filtering logic
  const filteredSizes = sizes.filter(size => {
    const matchesSearch =
      size.name.toLowerCase().includes(search.toLowerCase()) ||
      (size.description && size.description.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch;
  });

  // --- Add/Edit Modal Logic ---
  const openAddModal = () => {
    setForm(defaultSizeForm);
    setModalType('add');
  };

  const openEditModal = (size: Size) => {
    setForm({
      name: size.name,
      description: size.description || '',
      isActive: size.isActive,
    });
    setSelectedSize(size);
    setModalType('edit');
  };

  const openViewModal = (size: Size) => {
    setSelectedSize(size);
    setModalType('view');
  };

  const openDeleteModal = (size: Size) => {
    setSelectedSize(size);
    setModalType('delete');
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedSize(null);
    setForm(defaultSizeForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (modalType === 'add') {
        await apiService.createSize(form);
        toast.success('Size created successfully');
      } else if (modalType === 'edit' && selectedSize) {
        await apiService.updateSize(selectedSize.id, form);
        toast.success('Size updated successfully');
      }
      closeModal();
      fetchSizes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save size');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedSize) return;

    setIsSubmitting(true);
    try {
      await apiService.deleteSize(selectedSize.id);
      toast.success('Size deleted successfully');
      closeModal();
      fetchSizes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete size');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading sizes...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-pink-600 animate-fadeIn flex items-center space-x-2">
            <div className="h-8 w-8 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
              <div className="h-4 w-4 bg-white rounded-sm"></div>
            </div>
            <span>Sizes Management</span>
          </h1>
          <p className="mt-2 text-gray-600">Manage product sizes and dimensions</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <Button 
            onClick={fetchSizes}
            variant="outline"
            className="flex items-center space-x-2 text-pink-500 border-pink-200 hover:bg-pink-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button 
            onClick={openAddModal}
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Size
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search sizes by name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {/* Sizes Table */}
      <div className="bg-white rounded-lg shadow-lg border-0 overflow-hidden">
        <Table>
          <TableHeader className="bg-gradient-to-r from-pink-50 to-purple-50">
            <TableRow>
              <TableHead className="font-semibold text-gray-900">Name</TableHead>
              <TableHead className="font-semibold text-gray-900">Description</TableHead>
              <TableHead className="font-semibold text-gray-900">Status</TableHead>
              <TableHead className="font-semibold text-gray-900">Created</TableHead>
              <TableHead className="font-semibold text-gray-900 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSizes.length > 0 ? (
              filteredSizes.map((size) => (
                <TableRow key={size.id} className="hover:bg-gray-50 transition-colors">
                  <TableCell className="font-medium text-gray-900">{size.name}</TableCell>
                  <TableCell className="text-gray-600 max-w-xs truncate">
                    {size.description || 'No description'}
                  </TableCell>
                  <TableCell>
                    <Badge className={size.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {size.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {size.createdAt ? new Date(size.createdAt).toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openViewModal(size)}
                        className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(size)}
                        className="h-8 w-8 text-green-600 hover:bg-green-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteModal(size)}
                        className="h-8 w-8 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                  {search ? 'No sizes found matching your search.' : 'No sizes available.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modals */}
      {/* Add/Edit Modal */}
      <Dialog open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{modalType === 'add' ? 'Add New Size' : 'Edit Size'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter size name (e.g., XS, S, M, L, XL)"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Enter description or measurements"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="isActive" className="text-sm text-gray-700">Active</label>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : modalType === 'add' ? 'Create Size' : 'Update Size'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={modalType === 'view'} onOpenChange={closeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Size Details</DialogTitle>
          </DialogHeader>
          {selectedSize && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <p className="text-gray-900 font-semibold">{selectedSize.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <p className="text-gray-900">{selectedSize.description || 'No description'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <Badge className={selectedSize.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {selectedSize.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
                <p className="text-gray-900">
                  {selectedSize.createdAt ? new Date(selectedSize.createdAt).toLocaleString() : 'N/A'}
                </p>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={closeModal}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={modalType === 'delete'} onOpenChange={closeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Size</DialogTitle>
          </DialogHeader>
          {selectedSize && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Are you sure you want to delete the size <strong>"{selectedSize.name}"</strong>? 
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleDelete}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Deleting...' : 'Delete Size'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}; 