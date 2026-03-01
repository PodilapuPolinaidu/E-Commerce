import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
    Pagination, PaginationContent, PaginationItem,
    PaginationLink, PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import api from '@/lib/api';

export const SubCategories = () => {
    const [subCategories, setSubCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [selected, setSelected] = useState<any>(null);
    const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | null>(null);
    const itemsPerPage = 5;

    useEffect(() => {
        const fetchSubCategories = async () => {
            try {
                const response = await api.get('/categories/subcategories');
                const data = response.data;
                setSubCategories(Array.isArray(data) ? data : data?.data || []);
            } catch (err) {
                console.error('❌ Failed to fetch subcategories:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchSubCategories();
    }, []);

    const totalPages = Math.ceil(subCategories.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentSubCategories = subCategories.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (page: number) => setCurrentPage(page);

    const handleChange = (key: string, value: string | boolean | number) => {
        setSelected({ ...selected, [key]: value });
    };

    const handleUpdate = async () => {
        try {
            // Only send the required fields that the API expects
            const payload = {
                name: selected.name.trim(),
                categoryId: selected.categoryId,
                gender: selected.gender || 'UNISEX',
                description: selected.description || '',
                isActive: selected.isActive
            };
            
            console.log('🔍 Sending update payload:', payload);
            
            const response = await api.put(`/categories/subcategories/${selected.id}`, payload);
            setModalType(null);
            const updated = response.data;
            setSubCategories(prev => prev.map(item => item.id === updated.id ? updated : item));
        } catch (error) {
            console.error('Failed to update subcategory:', error);
            alert('Failed to update subcategory. Please try again.');
        }
    };

    const handleDelete = async () => {
        if (!selected || !selected.id) {
            alert('No subcategory selected for deletion');
            return;
        }

        try {
            console.log('🔍 Attempting to delete subcategory:', selected.id);
            
            const response = await api.delete(`/categories/subcategories/${selected.id}`);
            
            console.log('🔍 Delete response:', response);
            
            // Check if the response indicates success
            if (response.status === 200 || response.status === 204) {
                // Remove from local state
            setSubCategories(prev => prev.filter(item => item.id !== selected.id));
            setModalType(null);
                alert('Subcategory deleted successfully!');
            } else {
                throw new Error(`Unexpected response status: ${response.status}`);
            }
        } catch (error: any) {
            console.error('Failed to delete subcategory:', error);
            
            // Handle different types of errors
            if (error.response) {
                // Server responded with error status
                const status = error.response.status;
                const message = error.response.data?.message || 'Unknown server error';
                
                if (status === 404) {
                    alert('Subcategory not found. It may have already been deleted.');
                } else if (status === 403) {
                    alert('You do not have permission to delete this subcategory.');
                } else if (status === 409) {
                    alert('Cannot delete subcategory. It may be in use by products.');
                } else if (status === 500) {
                    alert('Server error occurred. Please try again later.');
                } else {
                    alert(`Error ${status}: ${message}`);
                }
            } else if (error.request) {
                // Network error
                alert('Network error. Please check your connection and try again.');
            } else {
                // Other error
                alert('An unexpected error occurred. Please try again.');
            }
        }
    };

    return (
        <div className="max-w-7xl mx-auto w-full p-6">
            {/* Header */}
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">List Sub Categories</h1>
                    <p className="text-gray-600">Manage Sub Categories</p>
                </div>
                <Link to="/admin/subcategories/add" className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center shadow">
                    <Plus className="h-4 w-4 mr-2" /> Add Sub Category
                </Link>
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
                {loading ? (
                    <div className="px-6 py-4 text-gray-500 text-sm">Loading subcategories...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="text-black">#</TableHead>
                                    <TableHead className="text-black">Name</TableHead>
                                    <TableHead className="text-black">Parent</TableHead>
                                    <TableHead className="text-black">Status</TableHead>
                                    <TableHead className="text-black">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentSubCategories.map((item, idx) => (
                                    <TableRow key={item.id}>
                                        <TableCell>{startIndex + idx + 1}</TableCell>
                                        <TableCell>{item.name}</TableCell>
                                        <TableCell>{item.category?.name || 'N/A'}</TableCell>
                                        <TableCell>
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {item.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                <button onClick={() => { setSelected(item); setModalType('view'); }} className="text-pink-500 hover:text-pink-600"><Eye className="h-4 w-4" /></button>
                                                <button onClick={() => { setSelected(item); setModalType('edit'); }} className="text-pink-500 hover:text-pink-600"><Edit className="h-4 w-4" /></button>
                                                <button onClick={() => { setSelected(item); setModalType('delete'); }} className="text-red-600 hover:text-red-900"><Trash2 className="h-4 w-4" /></button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}

                {/* Pagination */}
                <div className="px-4 py-3 border-t border-gray-200">
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); if (currentPage > 1) handlePageChange(currentPage - 1); }}
                                    className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                                />
                            </PaginationItem>
                            {Array.from({ length: totalPages }, (_, i) => (
                                <PaginationItem key={i + 1}>
                                    <PaginationLink
                                        href="#"
                                        onClick={(e) => { e.preventDefault(); handlePageChange(i + 1); }}
                                        isActive={currentPage === i + 1}
                                    >
                                        {i + 1}
                                    </PaginationLink>
                                </PaginationItem>
                            ))}
                            <PaginationItem>
                                <PaginationNext
                                    href="#"
                                    onClick={(e) => { e.preventDefault(); if (currentPage < totalPages) handlePageChange(currentPage + 1); }}
                                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            </div>

            {/* View Modal */}
            {modalType === 'view' && selected && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full relative">
                        <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500">×</button>
                        <h2 className="text-lg font-bold mb-4">View Sub Category</h2>
                        <p><strong>Name:</strong> {selected.name}</p>
                        <p><strong>Parent Category:</strong> {selected.category?.name || 'N/A'}</p>
                        <p><strong>Status:</strong> {selected.isActive ? 'Active' : 'Inactive'}</p>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {modalType === 'edit' && selected && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500">×</button>
                        <h2 className="text-lg font-bold mb-4">Edit Sub Category</h2>
                        
                        <div className="space-y-4">
                            {/* Name */}
                            <div>
                                <Label htmlFor="edit-name" className="text-sm font-medium text-gray-700">Name *</Label>
                                <Input 
                                    id="edit-name"
                                    value={selected.name || ''} 
                                    onChange={e => handleChange('name', e.target.value)} 
                                    className="mt-1"
                                    placeholder="Enter subcategory name"
                                />
                            </div>

                            {/* Category ID */}
                            <div>
                                <Label htmlFor="edit-categoryId" className="text-sm font-medium text-gray-700">Category ID *</Label>
                                <Input 
                                    id="edit-categoryId"
                                    type="number"
                                    value={selected.categoryId || ''} 
                                    onChange={e => handleChange('categoryId', parseInt(e.target.value) || 0)} 
                                    className="mt-1"
                                    placeholder="Enter category ID"
                                />
                            </div>

                            {/* Gender */}
                            <div>
                                <Label htmlFor="edit-gender" className="text-sm font-medium text-gray-700">Gender</Label>
                                <Select 
                                    value={selected.gender || 'UNISEX'} 
                                    onValueChange={(value) => handleChange('gender', value)}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="MEN">Men</SelectItem>
                                        <SelectItem value="WOMEN">Women</SelectItem>
                                        <SelectItem value="UNISEX">Unisex</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Description */}
                            <div>
                                <Label htmlFor="edit-description" className="text-sm font-medium text-gray-700">Description</Label>
                                <Textarea 
                                    id="edit-description"
                                    value={selected.description || ''} 
                                    onChange={e => handleChange('description', e.target.value)} 
                                    className="mt-1"
                                    placeholder="Enter description"
                                    rows={3}
                                />
                            </div>

                            {/* Active Status */}
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="edit-isActive"
                                    checked={selected.isActive || false}
                                    onCheckedChange={(checked) => handleChange('isActive', checked)}
                                />
                                <Label htmlFor="edit-isActive" className="text-sm font-medium text-gray-700">Active</Label>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setModalType(null)}>Cancel</Button>
                            <Button onClick={handleUpdate} className="bg-pink-500 hover:bg-pink-600">Update</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {modalType === 'delete' && selected && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full relative">
                        <button onClick={() => setModalType(null)} className="absolute top-2 right-2 text-gray-500">×</button>
                        <h2 className="text-lg font-bold mb-4">Delete Sub Category</h2>
                        <p>Are you sure you want to delete <strong>{selected.name}</strong>?</p>
                        <p className="text-sm text-gray-600 mt-2">This action cannot be undone.</p>
                        <div className="mt-4 flex justify-end space-x-2">
                            <Button 
                                variant="outline" 
                                onClick={() => setModalType(null)}
                            >
                                Cancel
                            </Button>
                            <Button 
                                variant="destructive" 
                                onClick={handleDelete}
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
