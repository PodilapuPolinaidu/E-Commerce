import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { apiService, Category } from '@/lib/api';

export const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | null>(null);
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await apiService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      // Optionally show a toast or error UI
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchCategories();
  }, []);

  const handleUpdate = async () => {
    if (!selectedCategory) return;
    // If your API expects FormData, convert selectedCategory to FormData here
    const formData = new FormData();
    formData.append('name', selectedCategory.name);
    formData.append('isActive', String(selectedCategory.isActive));
    await apiService.updateCategory(selectedCategory.id, formData);
    fetchCategories();
    setModalType(null);
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;
    await apiService.deleteCategory(selectedCategory.id);
    fetchCategories();
    setModalType(null);
  };
  return (
    <div className="max-w-7xl mx-auto w-full p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">Categories Management</h1>
          <p className="text-gray-600">Manage categories and promotional codes</p>
        </div>
        <Link
          to="/admin/categories/add"
          className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center shadow"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Link>
      </div>

      {loading ? (
        <div className="text-center text-sm text-gray-500">Loading categories...</div>
      ) : categories.length === 0 ? (
        <div className="text-center text-sm text-gray-500">No categories found.</div>
      ) : (
        <div className="overflow-x-auto bg-white border border-gray-200 shadow-sm rounded-xl">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">#</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categories.map((category, index) => (
                <tr key={category.id}>
                  <td className="px-6 py-4">{index + 1}</td>
                  <td className="px-6 py-4">{category.name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${category.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {category.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button onClick={() => { setSelectedCategory(category); setModalType('view'); }} className="text-pink-500 hover:text-pink-600"><Eye className="h-4 w-4" /></button>
                      <button onClick={() => { setSelectedCategory(category); setModalType('edit'); }} className="text-pink-500 hover:text-pink-600"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => { setSelectedCategory(category); setModalType('delete'); }} className="text-red-600 hover:text-red-900"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* View Modal */}
      {modalType === 'view' && selectedCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
            <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500"><X /></button>
            <h2 className="text-lg font-bold mb-4">View Category</h2>
            <p><strong>Name:</strong> {selectedCategory.name}</p>
            <p><strong>Status:</strong> {selectedCategory.isActive ? 'Active' : 'Inactive'}</p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {modalType === 'edit' && selectedCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
            <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500"><X /></button>
            <h2 className="text-lg font-bold mb-4">Edit Category</h2>
            <Input
              placeholder="Category Name"
              value={selectedCategory.name}
              onChange={(e) => setSelectedCategory({ ...selectedCategory, name: e.target.value })}
              className="mb-4"
            />
            <select
              value={selectedCategory.isActive ? 'active' : 'inactive'}
              onChange={(e) => setSelectedCategory({ ...selectedCategory, isActive: e.target.value === 'active' })}
              className="w-full border rounded px-3 py-2 mb-4"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <div className="flex justify-end">
              <Button onClick={handleUpdate}>Update</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modalType === 'delete' && selectedCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
            <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500"><X /></button>
            <h2 className="text-lg font-bold mb-4">Delete Category</h2>
            <p>Are you sure you want to delete <strong>{selectedCategory.name}</strong>?</p>
            <div className="mt-4 flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
