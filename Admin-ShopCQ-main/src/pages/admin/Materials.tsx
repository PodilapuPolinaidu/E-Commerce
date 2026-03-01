import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface Material {
  id: number;
  name: string;
  isActive: boolean;
}

export const Materials = () => {
  const [materials, setmaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | null>(null);

  const fetchmaterials = async () => {
    try {
      setLoading(true);
      const response = await api.get('/materials');
      const data = response.data;
      setmaterials(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('Error fetching materials:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchmaterials();
  }, []);

  const handleUpdate = async () => {
    if (!selectedMaterial) return;

    try {
      await api.put(`/materials/${selectedMaterial.id}`, selectedMaterial);
      fetchmaterials();
      setModalType(null);
    } catch (error) {
      console.error('Failed to update material:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedMaterial) return;

    try {
      await api.delete(`/materials/${selectedMaterial.id}`);
      fetchmaterials();
      setModalType(null);
    } catch (error) {
      console.error('Failed to delete material:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">Materials Management</h1>
          <p className="text-gray-600">Manage materials and promotional codes</p>
        </div>
        <Link
          to="/admin/materials/add"
          className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center shadow"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Material
        </Link>
      </div>

      {loading ? (
        <div className="text-center text-sm text-gray-500">Loading materials...</div>
      ) : materials.length === 0 ? (
        <div className="text-center text-sm text-gray-500">No materials found.</div>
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
              {materials.map((Material, index) => (
                <tr key={Material.id}>
                  <td className="px-6 py-4">{index + 1}</td>
                  <td className="px-6 py-4">{Material.name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${Material.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {Material.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button onClick={() => { setSelectedMaterial(Material); setModalType('view'); }} className="text-pink-500 hover:text-pink-600"><Eye className="h-4 w-4" /></button>
                      <button onClick={() => { setSelectedMaterial(Material); setModalType('edit'); }} className="text-pink-500 hover:text-pink-600"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => { setSelectedMaterial(Material); setModalType('delete'); }} className="text-red-600 hover:text-red-900"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Modal */}
      {modalType === 'view' && selectedMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
            <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500"><X /></button>
            <h2 className="text-lg font-bold mb-4">View Material</h2>
            <p><strong>Name:</strong> {selectedMaterial.name}</p>
            <p><strong>Status:</strong> {selectedMaterial.isActive ? 'Active' : 'Inactive'}</p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {modalType === 'edit' && selectedMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
            <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500"><X /></button>
            <h2 className="text-lg font-bold mb-4">Edit Material</h2>
            <Input
              placeholder="Material Name"
              value={selectedMaterial.name}
              onChange={(e) => setSelectedMaterial({ ...selectedMaterial, name: e.target.value })}
              className="mb-4"
            />
            <select
              value={selectedMaterial.isActive ? 'active' : 'inactive'}
              onChange={(e) => setSelectedMaterial({ ...selectedMaterial, isActive: e.target.value === 'active' })}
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
      {modalType === 'delete' && selectedMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative">
            <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500"><X /></button>
            <h2 className="text-lg font-bold mb-4">Delete Material</h2>
            <p>Are you sure you want to delete <strong>{selectedMaterial.name}</strong>?</p>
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
