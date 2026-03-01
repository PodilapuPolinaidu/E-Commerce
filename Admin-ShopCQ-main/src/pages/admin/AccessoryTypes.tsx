import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus, Search, RefreshCw } from 'lucide-react';
import { apiService, AccessoryType } from '@/lib/api';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

const defaultAccessoryTypeForm = {
  name: '',
  description: '',
  isActive: true,
};

type AccessoryTypeForm = Omit<AccessoryType, 'id' | 'createdAt' | 'updatedAt'>;

export const AccessoryTypes = () => {
  const [accessoryTypes, setAccessoryTypes] = useState<AccessoryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAccessoryType, setSelectedAccessoryType] = useState<AccessoryType | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | 'add' | null>(null);
  const [form, setForm] = useState<AccessoryTypeForm>(defaultAccessoryTypeForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const fetchAccessoryTypes = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAccessoryTypes();
      setAccessoryTypes(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessoryTypes();
  }, []);

  // Filtering logic
  const filteredAccessoryTypes = accessoryTypes.filter(accessoryType => {
    const matchesSearch =
      accessoryType.name.toLowerCase().includes(search.toLowerCase()) ||
      (accessoryType.description && accessoryType.description.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch;
  });

  // --- Add/Edit Modal Logic ---
  const openAddModal = () => {
    setForm(defaultAccessoryTypeForm);
    setModalType('add');
  };

  const openEditModal = (accessoryType: AccessoryType) => {
    setForm({
      name: accessoryType.name,
      description: accessoryType.description || '',
      isActive: accessoryType.isActive,
    });
    setSelectedAccessoryType(accessoryType);
    setModalType('edit');
  };

  const openViewModal = (accessoryType: AccessoryType) => {
    setSelectedAccessoryType(accessoryType);
    setModalType('view');
  };

  const openDeleteModal = (accessoryType: AccessoryType) => {
    setSelectedAccessoryType(accessoryType);
    setModalType('delete');
  };

  const closeModal = () => {
    setModalType(null);
    setSelectedAccessoryType(null);
    setForm(defaultAccessoryTypeForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (modalType === 'add') {
        await apiService.createAccessoryType(form);
        toast.success('Accessory type created successfully');
      } else if (modalType === 'edit' && selectedAccessoryType) {
        await apiService.updateAccessoryType(selectedAccessoryType.id, form);
        toast.success('Accessory type updated successfully');
      }
      closeModal();
      fetchAccessoryTypes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save accessory type');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAccessoryType) return;

    setIsSubmitting(true);
    try {
      await apiService.deleteAccessoryType(selectedAccessoryType.id);
      toast.success('Accessory type deleted successfully');
      closeModal();
      fetchAccessoryTypes();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete accessory type');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin text-pink-600" />
          <span className="text-gray-600">Loading accessory types...</span>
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
            <span>Accessory Types Management</span>
          </h1>
          <p className="mt-2 text-gray-600">Manage product accessory types and categories</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <Button 
            onClick={fetchAccessoryTypes}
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
            Add Accessory Type
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search accessory types by name or description..."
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

      {/* Accessory Types Table */}
      <div className="bg-white rounded-lg shadow-lg border-0 overflow-hidden">
        <Table>
          <TableHeader className="bg-gradient-to-r from-pink-50 to-purple-50">
            <TableRow>
              <TableHead className="font-semibold text-gray-900">ID</TableHead>
              <TableHead className="font-semibold text-gray-900">Name</TableHead>
              <TableHead className="font-semibold text-gray-900">Description</TableHead>
              <TableHead className="font-semibold text-gray-900">Status</TableHead>
              <TableHead className="font-semibold text-gray-900 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAccessoryTypes.length > 0 ? (
              filteredAccessoryTypes.map((accessoryType) => (
                <TableRow key={accessoryType.id} className="hover:bg-gray-50 transition-colors">
                  <TableCell className="text-sm text-gray-900">{accessoryType.id}</TableCell>
                  <TableCell className="font-medium text-gray-900">{accessoryType.name}</TableCell>
                  <TableCell className="text-gray-600 max-w-xs truncate">
                    {accessoryType.description || 'No description'}
                  </TableCell>
                  <TableCell>
                    <Badge className={accessoryType.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {accessoryType.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openViewModal(accessoryType)}
                        className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(accessoryType)}
                        className="h-8 w-8 text-green-600 hover:bg-green-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteModal(accessoryType)}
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
                <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                  No accessory types found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {modalType === 'add' ? 'Add Accessory Type' : 'Edit Accessory Type'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Necklace"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="e.g., Jewelry worn around the neck"
                rows={3}
                className="mt-1"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={form.isActive}
                onCheckedChange={(checked) => setForm(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={closeModal} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !form.name.trim()}>
                {isSubmitting ? 'Saving...' : (modalType === 'add' ? 'Create' : 'Update')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={modalType === 'view'} onOpenChange={closeModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Accessory Type Details</DialogTitle>
          </DialogHeader>
          {selectedAccessoryType && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-700">Name</Label>
                <p className="text-gray-900">{selectedAccessoryType.name}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Description</Label>
                <p className="text-gray-900">{selectedAccessoryType.description || 'No description'}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-700">Status</Label>
                <Badge className={selectedAccessoryType.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {selectedAccessoryType.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={closeModal}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={modalType === 'delete'} onOpenChange={closeModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Accessory Type</DialogTitle>
          </DialogHeader>
          {selectedAccessoryType && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Are you sure you want to delete "{selectedAccessoryType.name}"? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={closeModal} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
                  {isSubmitting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}; 