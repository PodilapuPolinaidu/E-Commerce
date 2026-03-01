import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2, Plus, X } from 'lucide-react';
import { apiService, Banner } from '@/lib/api';
import { Link } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Pagination, PaginationContent, PaginationItem,
  PaginationLink, PaginationNext, PaginationPrevious
} from "@/components/ui/pagination";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const defaultBannerForm = {
  title: '',
  description: '',
  imageUrl: '',
  mobileImageUrl: '',
  linkUrl: '',
  type: '',
  status: 'active' as 'active' | 'inactive',
  position: '',
  sortOrder: 0,
  isActive: true,
  categoryId: 0,
  startDate: '',
  endDate: '',
  buttonText: '',
  buttonColor: '',
  altText: '',
  metaTitle: '',
  metaDescription: '',
  image: null as File | string | null,
};

type BannerForm = Omit<Banner, 'id' | 'createdAt' | 'updatedAt' | 'clickCount' | 'viewCount'> & { image: File | string | null; status: 'active' | 'inactive' };

const typeOptions = [
  { value: 'hero', label: 'Hero' },
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'popup', label: 'Popup' },
  { value: 'footer', label: 'Footer' },
];
const positionOptions = [
  { value: 'top', label: 'Top' },
  { value: 'middle', label: 'Middle' },
  { value: 'bottom', label: 'Bottom' },
];

export const Banners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'delete' | 'add' | null>(null);
  const [form, setForm] = useState<BannerForm>({ ...defaultBannerForm, image: null });
  const [formImagePreview, setFormImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [categories, setCategories] = useState<{ id: string | number; name: string }[]>([]);
  const [formMobileImage, setFormMobileImage] = useState<File | null>(null);
  const [formMobileImagePreview, setFormMobileImagePreview] = useState<string | null>(null);

  const itemsPerPage = 5;

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const data = await apiService.getBanners();
      setBanners(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
    apiService.getCategories().then((cats) => setCategories(cats));
  }, []);

  // Filtering logic
  const filteredBanners = banners.filter(banner => {
    const matchesSearch =
      banner.title.toLowerCase().includes(search.toLowerCase()) ||
      banner.description.toLowerCase().includes(search.toLowerCase()) ||
      (banner.linkUrl && banner.linkUrl.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus =
      statusFilter === 'all' || banner.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const totalPages = Math.ceil(filteredBanners.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentBanners = filteredBanners.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => setCurrentPage(page);

  // --- Add/Edit Modal Logic ---
  const openAddModal = () => {
    setForm({ ...defaultBannerForm, image: null });
    setFormImagePreview(null);
    setModalType('add');
  };
  const openEditModal = (banner: Banner) => {
    setForm({
      title: banner.title,
      description: banner.description || '',
      imageUrl: banner.imageUrl || '',
      mobileImageUrl: banner.mobileImageUrl || '',
      linkUrl: banner.linkUrl || '',
      type: banner.type || '',
      status: banner.status,
      position: banner.position || '',
      sortOrder: banner.sortOrder || 0,
      isActive: banner.isActive,
      categoryId: banner.categoryId || 0,
      startDate: banner.startDate ? banner.startDate.slice(0, 10) : '',
      endDate: banner.endDate ? banner.endDate.slice(0, 10) : '',
      buttonText: banner.buttonText || '',
      buttonColor: banner.buttonColor || '',
      altText: banner.altText || '',
      metaTitle: banner.metaTitle || '',
      metaDescription: banner.metaDescription || '',
      image: '',
    });
    setFormImagePreview(banner.imageUrl ? banner.imageUrl : null);
    setSelectedBanner(banner);
    setModalType('edit');
  };
  const openViewModal = (banner: Banner) => {
    setSelectedBanner(banner);
    setModalType('view');
  };
  const openDeleteModal = (banner: Banner) => {
    setSelectedBanner(banner);
    setModalType('delete');
  };
  const closeModal = () => {
    setModalType(null);
    setSelectedBanner(null);
    setForm({ ...defaultBannerForm, image: null });
    setFormImagePreview(null);
    setIsSubmitting(false);
  };

  const handleFormChange = (field: keyof BannerForm, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };
  const handleFormImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, image: file }));
      setFormImagePreview(URL.createObjectURL(file));
    }
  };
  const handleFormMobileImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormMobileImage(file);
      setFormMobileImagePreview(URL.createObjectURL(file));
    }
  };

  // --- CRUD Actions ---
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { image, ...rest } = form;
      const payload = {
        ...rest,
        categoryId: form.categoryId ? Number(form.categoryId) : 0,
        sortOrder: Number(form.sortOrder),
        status: form.status,
        isActive: !!form.isActive,
      };
      await apiService.createBanner(payload);
      closeModal();
      fetchBanners();
    } catch (err: any) {
      setError(err.message || 'Failed to add banner');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBanner) return;
    setIsSubmitting(true);
    try {
      const { image, ...rest } = form;
      const payload = {
        ...rest,
        categoryId: form.categoryId ? Number(form.categoryId) : 0,
        sortOrder: Number(form.sortOrder),
        status: form.status,
        isActive: !!form.isActive,
      };
      await apiService.updateBanner(String(selectedBanner.id), payload);
      closeModal();
      fetchBanners();
    } catch (err: any) {
      setError(err.message || 'Failed to update banner');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleDelete = async () => {
    if (!selectedBanner) return;
    setIsSubmitting(true);
    try {
      await apiService.deleteBanner(String(selectedBanner.id));
      closeModal();
      fetchBanners();
    } catch (err: any) {
      setError(err.message || 'Failed to delete banner');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">Banners Management</h1>
          <p className="text-gray-600">Manage banners and promotional images</p>
        </div>
        <Button onClick={openAddModal} className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center shadow">
          <Plus className="h-4 w-4 mr-2" /> Add Banner
        </Button>
      </div>
      <div className="flex flex-col md:flex-row md:items-end gap-3 bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
          <Input
            placeholder="Search by title, description, or link..."
            value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value as 'all' | 'active' | 'inactive'); setCurrentPage(1); }}
            className="w-full border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg font-medium text-gray-900">Banner List</h3>
          {loading ? (
            <p className="text-sm text-gray-500">Loading banners...</p>
          ) : (
            <p className="mt-1 text-sm text-gray-500">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, banners.length)} of {banners.length} banners
            </p>
          )}
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        </div>

        {!loading && (
          <div className="overflow-x-auto">
            <Table className="border rounded-lg overflow-hidden">
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead className="text-black">Title</TableHead>
                  <TableHead className="text-black">Description</TableHead>
                  <TableHead className="text-black">Image</TableHead>
                  <TableHead className="text-black">Link</TableHead>
                  <TableHead className="text-black">Position</TableHead>
                  <TableHead className="text-black">Status</TableHead>
                  <TableHead className="text-black">Type</TableHead>
                  <TableHead className="text-black">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentBanners.map((banner, i) => (
                  <TableRow key={banner.id} className="hover:bg-gray-100 transition-all duration-200 animate-fadeIn">
                    <TableCell>{startIndex + i + 1}</TableCell>
                    <TableCell className="font-semibold text-gray-900">{banner.title}</TableCell>
                    <TableCell className="text-gray-700 max-w-xs truncate">{banner.description}</TableCell>
                    <TableCell>
                      {banner.imageUrl && (
                        <img src={banner.imageUrl} alt={banner.altText || 'Banner'} className="h-12 w-20 object-cover border rounded shadow-sm" />
                      )}
                    </TableCell>
                    <TableCell>
                      {banner.linkUrl ? (
                        <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline break-all">{banner.linkUrl}</a>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <span className="inline-block px-2 py-1 text-xs rounded bg-gray-100 text-gray-700 border border-gray-200">
                        {banner.position}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${banner.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {banner.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-block px-2 py-1 text-xs rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                        {banner.type}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <button onClick={() => openViewModal(banner)} className="text-pink-500 hover:text-pink-600"><Eye className="h-4 w-4" /></button>
                        <button onClick={() => openEditModal(banner)} className="text-pink-500 hover:text-pink-600"><Edit className="h-4 w-4" /></button>
                        <button onClick={() => openDeleteModal(banner)} className="text-red-600 hover:text-red-900"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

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
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    onClick={(e) => { e.preventDefault(); handlePageChange(page); }}
                    isActive={page === currentPage}
                  >
                    {page}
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

      {/* Add/Edit Modal */}
      {(modalType === 'add' || modalType === 'edit') && (
        <Dialog open={true} onOpenChange={closeModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300">
            <DialogHeader className={`bg-gradient-to-r ${modalType === 'add' ? 'from-blue-50 to-indigo-50' : 'from-green-50 to-emerald-50'} rounded-t-lg -mt-6 -mx-6 px-6 py-4`}>
              <DialogTitle className="flex items-center space-x-2 text-xl">
                {modalType === 'add' ? <Plus className="h-6 w-6 text-blue-600" /> : <Edit className="h-6 w-6 text-green-600" />}
                <span>{modalType === 'add' ? 'Add Banner' : 'Edit Banner'}</span>
              </DialogTitle>
              <p className={`text-sm ${modalType === 'add' ? 'text-blue-700' : 'text-green-700'} mt-1`}>
                {modalType === 'add' ? 'Create a new promotional banner' : 'Update banner information and settings'}
              </p>
            </DialogHeader>
            <form onSubmit={modalType === 'add' ? handleAdd : handleEdit} className="space-y-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6">
                <Input placeholder="Title" value={form.title} onChange={e => handleFormChange('title', e.target.value)} required />
                <Input placeholder="Description" value={form.description} onChange={e => handleFormChange('description', e.target.value)} />
                <Input placeholder="Link URL" value={form.linkUrl} onChange={e => handleFormChange('linkUrl', e.target.value)} />
                <Select value={form.type} onValueChange={v => handleFormChange('type', v)}>
                  <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    {typeOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={form.status} onValueChange={v => handleFormChange('status', v as 'active' | 'inactive')}>
                  <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={form.position} onValueChange={v => handleFormChange('position', v)}>
                  <SelectTrigger><SelectValue placeholder="Position" /></SelectTrigger>
                  <SelectContent>
                    {positionOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input placeholder="Sort Order" type="number" value={form.sortOrder} onChange={e => handleFormChange('sortOrder', Number(e.target.value))} />
                <Select value={String(form.categoryId)} onValueChange={v => handleFormChange('categoryId', v)}>
                  <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold mb-1">Start Date</label>
                    <Input type="date" value={form.startDate} onChange={e => handleFormChange('startDate', e.target.value)} />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold mb-1">End Date</label>
                    <Input type="date" value={form.endDate} onChange={e => handleFormChange('endDate', e.target.value)} />
                  </div>
                </div>
                <Input placeholder="Button Text" value={form.buttonText} onChange={e => handleFormChange('buttonText', e.target.value)} />
                <div>
                  <label className="block text-xs font-semibold mb-1">Button Color</label>
                  <Input type="color" value={form.buttonColor} onChange={e => handleFormChange('buttonColor', e.target.value)} className="w-12 h-8 p-0 border-none" />
                </div>
                <Input placeholder="Alt Text" value={form.altText} onChange={e => handleFormChange('altText', e.target.value)} />
                <Input placeholder="Meta Title" value={form.metaTitle} onChange={e => handleFormChange('metaTitle', e.target.value)} />
                <Input placeholder="Meta Description" value={form.metaDescription} onChange={e => handleFormChange('metaDescription', e.target.value)} />
                <div className="flex items-center space-x-2 mb-2">
                  <input type="checkbox" checked={form.isActive} onChange={e => handleFormChange('isActive', e.target.checked)} id="isActive" />
                  <label htmlFor="isActive" className="text-sm">Active</label>
                </div>
              </div>
              <div className="flex justify-end space-x-3 px-6 pt-4 border-t mt-4">
                <Button type="button" variant="outline" onClick={closeModal} className="rounded-lg">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-lg text-white px-6">
                  {isSubmitting ? 'Saving...' : (modalType === 'add' ? 'Add' : 'Update')}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* View Modal */}
      {modalType === 'view' && selectedBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 transition-opacity animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full relative transform transition-all animate-modal-pop">
            <div className="bg-gradient-to-r from-indigo-50 to-purple-100 rounded-t-2xl px-6 py-4 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold text-indigo-700 flex items-center space-x-2">View Banner</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition"><X className="h-5 w-5" /></button>
            </div>
            <div className="px-6 py-6">
              {selectedBanner.imageUrl && (
                <img src={selectedBanner.imageUrl} alt={selectedBanner.altText || 'Banner'} className="w-full h-40 object-cover rounded-lg border mb-4 shadow" />
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-800">
                <div><span className="font-semibold">Title:</span> {selectedBanner.title}</div>
                <div><span className="font-semibold">Status:</span> <span className={`inline-block px-2 py-1 text-xs rounded-full ${selectedBanner.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{selectedBanner.status === 'active' ? 'Active' : 'Inactive'}</span></div>
                <div><span className="font-semibold">Type:</span> {selectedBanner.type}</div>
                <div><span className="font-semibold">Position:</span> {selectedBanner.position}</div>
                <div className="md:col-span-2"><span className="font-semibold">Description:</span> {selectedBanner.description}</div>
                <div className="md:col-span-2"><span className="font-semibold">Link:</span> <a href={selectedBanner.linkUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline break-all">{selectedBanner.linkUrl}</a></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modalType === 'delete' && selectedBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 transition-opacity animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full relative transform transition-all animate-modal-pop">
            <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-t-2xl px-6 py-4 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold text-red-700 flex items-center space-x-2"><Trash2 className="h-5 w-5 text-red-400 mr-2" />Delete Banner</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition"><X className="h-5 w-5" /></button>
            </div>
            <div className="px-6 py-6">
              <p className="text-gray-800">Are you sure you want to delete banner <span className="font-semibold text-red-600">{selectedBanner.title}</span>?</p>
              <div className="mt-6 flex justify-end space-x-3">
                <Button variant="outline" onClick={closeModal} className="rounded-lg">Cancel</Button>
                <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting} className="rounded-lg">Delete</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

