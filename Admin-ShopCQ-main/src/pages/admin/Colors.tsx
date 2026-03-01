import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus, Search, RefreshCw } from 'lucide-react';
import { apiService, Color } from '@/lib/api';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

const defaultColorForm = {
  name: '',
  hexCode: '#000000',
  description: '',
  isActive: true,
};

type ColorForm = Omit<Color, 'id' | 'createdAt' | 'updatedAt'>;

export const Colors = () => {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<Color | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | 'add' | null>(null);
  const [form, setForm] = useState<ColorForm>(defaultColorForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const fetchColors = async () => {
    try {
      setLoading(true);
      const data = await apiService.getColors();
      setColors(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColors();
  }, []);

  // Filtering logic
  const filteredColors = colors.filter(color => {
    const matchesSearch =
      color.name.toLowerCase().includes(search.toLowerCase()) ||
      (color.description && color.description.toLowerCase().includes(search.toLowerCase())) ||
      (color.hexCode && color.hexCode.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch;
  });



  // --- Add/Edit Modal Logic ---
  const openAddModal = () => {
    setForm(defaultColorForm);
    setModalType('add');
  };

  const openEditModal = (color: Color) => {
    setForm({
      name: color.name,
      hexCode: color.hexCode || '#000000',
      description: color.description || '',
      isActive: color.isActive,
    });
    setSelectedColor(color);
    setModalType('edit');
  };

  const openViewModal = (color: Color) => {
    setSelectedColor(color);
    setModalType('view');
  };

  const openDeleteModal = (color: Color) => {
    setSelectedColor(color);
    setModalType('delete');
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedColor(null);
    setForm(defaultColorForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (modalType === 'add') {
        await apiService.createColor(form);
        toast.success('Color created successfully');
      } else if (modalType === 'edit' && selectedColor) {
        await apiService.updateColor(selectedColor.id, form);
        toast.success('Color updated successfully');
      }
      closeModal();
      fetchColors();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save color');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedColor) return;

    setIsSubmitting(true);
    try {
      await apiService.deleteColor(selectedColor.id);
      toast.success('Color deleted successfully');
      closeModal();
      fetchColors();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete color');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading colors...</span>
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
            <span>Colors Management</span>
          </h1>
          <p className="mt-2 text-gray-600">Manage product colors and their hex codes</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <Button 
            onClick={fetchColors}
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
            Add Color
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search colors by name, description, or hex code..."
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

      {/* Colors Table */}
      <div className="bg-white rounded-lg shadow-lg border-0 overflow-hidden">
        <Table>
          <TableHeader className="bg-gradient-to-r from-pink-50 to-purple-50">
            <TableRow>
              <TableHead className="font-semibold text-gray-900">Color</TableHead>
              <TableHead className="font-semibold text-gray-900">Name</TableHead>
              <TableHead className="font-semibold text-gray-900">Hex Code</TableHead>
              <TableHead className="font-semibold text-gray-900">Description</TableHead>
              <TableHead className="font-semibold text-gray-900">Status</TableHead>
              <TableHead className="font-semibold text-gray-900 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredColors.length > 0 ? (
              filteredColors.map((color) => (
                <TableRow key={color.id} className="hover:bg-gray-50 transition-colors">
                  <TableCell>
                    <div 
                      className="h-8 w-8 rounded-full border-2 border-gray-200"
                      style={{ backgroundColor: color.hexCode || '#000000' }}
                    />
                  </TableCell>
                  <TableCell className="font-medium text-gray-900">{color.name}</TableCell>
                  <TableCell className="font-mono text-sm">{color.hexCode || 'N/A'}</TableCell>
                  <TableCell className="text-gray-600 max-w-xs truncate">
                    {color.description || 'No description'}
                  </TableCell>
                  <TableCell>
                    <Badge className={color.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {color.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openViewModal(color)}
                        className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(color)}
                        className="h-8 w-8 text-green-600 hover:bg-green-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteModal(color)}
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
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  {search ? 'No colors found matching your search.' : 'No colors available.'}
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
            <DialogTitle>{modalType === 'add' ? 'Add New Color' : 'Edit Color'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color Preview</label>
              <div className="flex items-center space-x-3">
                <div 
                  className="h-12 w-12 rounded-lg border-2 border-gray-200"
                  style={{ backgroundColor: form.hexCode }}
                />
                <Input
                  type="color"
                  value={form.hexCode}
                  onChange={(e) => setForm({ ...form, hexCode: e.target.value })}
                  className="w-20 h-12 p-1"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter color name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hex Code</label>
              <Input
                value={form.hexCode}
                onChange={(e) => setForm({ ...form, hexCode: e.target.value })}
                placeholder="#000000"
                pattern="^#[0-9A-Fa-f]{6}$"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Enter description"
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
                {isSubmitting ? 'Saving...' : modalType === 'add' ? 'Create Color' : 'Update Color'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={modalType === 'view'} onOpenChange={closeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Color Details</DialogTitle>
          </DialogHeader>
          {selectedColor && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div 
                  className="h-16 w-16 rounded-lg border-2 border-gray-200"
                  style={{ backgroundColor: selectedColor.hexCode || '#000000' }}
                />
                <div>
                  <h3 className="text-lg font-semibold">{selectedColor.name}</h3>
                  <p className="text-sm text-gray-600 font-mono">{selectedColor.hexCode || 'N/A'}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <p className="text-gray-900">{selectedColor.description || 'No description'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <Badge className={selectedColor.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {selectedColor.isActive ? 'Active' : 'Inactive'}
                </Badge>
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
            <DialogTitle>Delete Color</DialogTitle>
          </DialogHeader>
          {selectedColor && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Are you sure you want to delete the color <strong>"{selectedColor.name}"</strong>? 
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
                  {isSubmitting ? 'Deleting...' : 'Delete Color'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}; 