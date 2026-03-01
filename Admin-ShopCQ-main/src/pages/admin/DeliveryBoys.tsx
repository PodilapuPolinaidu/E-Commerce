import React, { useState, useEffect } from 'react';
import { apiService, DeliveryBoy, CreateDeliveryBoyData, UpdateDeliveryBoyData, updateDeliveryBoyStatus } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TextField, SelectField } from '@/components/ui/FormField';
import { 
  Eye, 
  Edit, 
  Trash2, 
  Search, 
  MoreVertical, 
  Truck,
  RefreshCw,
  Plus,
  CheckCircle,
  UserCheck,
  UserX,
  MapPin
} from 'lucide-react';
import { toast } from 'sonner';

export const DeliveryBoys = () => {
  const [deliveryBoys, setDeliveryBoys] = useState<DeliveryBoy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDeliveryBoy, setSelectedDeliveryBoy] = useState<DeliveryBoy | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);
  const [locationForm, setLocationForm] = useState<{ latitude: string; longitude: string }>({ latitude: '', longitude: '' });

  useEffect(() => {
    fetchDeliveryBoys();
  }, []);

  const fetchDeliveryBoys = async () => {
    try {
      setLoading(true);
      const response = await apiService.getDeliveryBoys();
      let fetchedDeliveryBoys: DeliveryBoy[] = [];
      if (Array.isArray(response.data)) {
        fetchedDeliveryBoys = response.data;
      } else if (Array.isArray(response)) {
        fetchedDeliveryBoys = response;
      }
      setDeliveryBoys(fetchedDeliveryBoys);
    } catch (error: any) {
      console.error('Failed to fetch delivery boys:', error);
      toast.error('Failed to fetch delivery boys');
      setDeliveryBoys([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDeliveryBoy = async (deliveryBoyId: string) => {
    if (window.confirm('Are you sure you want to delete this delivery boy?')) {
      try {
        await apiService.deleteDeliveryBoy(deliveryBoyId);
        toast.success('Delivery boy deleted successfully');
        fetchDeliveryBoys();
      } catch (error: any) {
        console.error('Failed to delete delivery boy:', error);
        toast.error('Failed to delete delivery boy');
      }
    }
  };

  const handleUpdateDeliveryBoy = async (deliveryBoyId: string, data: UpdateDeliveryBoyData) => {
    try {
      await apiService.updateDeliveryBoy(deliveryBoyId, data);
      toast.success('Delivery boy updated successfully');
      setIsEditDialogOpen(false);
      fetchDeliveryBoys();
    } catch (error: any) {
      console.error('Failed to update delivery boy:', error);
      toast.error('Failed to update delivery boy');
    }
  };

  const handleCreateDeliveryBoy = async (data: CreateDeliveryBoyData) => {
    try {
      await apiService.createDeliveryBoy(data);
      toast.success('Delivery boy created successfully');
      setIsCreateDialogOpen(false);
      fetchDeliveryBoys();
    } catch (error: any) {
      console.error('Failed to create delivery boy:', error);
      toast.error('Failed to create delivery boy');
    }
  };

  const handleSetLocation = (boy: DeliveryBoy) => {
    setSelectedDeliveryBoy(boy);
    setLocationForm({ latitude: '', longitude: '' });
    setIsLocationDialogOpen(true);
  };

  const handleUpdateLocation = async () => {
    if (!selectedDeliveryBoy) return;
    try {
      await apiService.updateDeliveryBoyLocation(selectedDeliveryBoy.id, {
        latitude: parseFloat(locationForm.latitude),
        longitude: parseFloat(locationForm.longitude),
      });
      toast.success('Location updated successfully');
      setIsLocationDialogOpen(false);
      fetchDeliveryBoys();
    } catch (error: any) {
      toast.error('Failed to update location');
    }
  };

  const filteredDeliveryBoys = deliveryBoys.filter(deliveryBoy => {
    const matchesSearch = deliveryBoy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deliveryBoy.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deliveryBoy.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || deliveryBoy.currentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (currentStatus: string) => {
    const statusConfig = {
      available: { color: 'bg-green-100 text-green-800', label: 'Available' },
      assigned: { color: 'bg-blue-100 text-blue-800', label: 'Assigned' },
      inactive: { color: 'bg-gray-100 text-gray-800', label: 'Inactive' }
    };
    const config = statusConfig[currentStatus as keyof typeof statusConfig] || statusConfig.inactive;
    return (
      <Badge className={config.color}>{config.label}</Badge>
    );
  };

  return (
    <div className="max-w-7xl mx-auto w-full p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-pink-600 animate-fadeIn flex items-center space-x-2">
            <Truck className="h-8 w-8 text-pink-500" />
            <span>Delivery Boys Management</span>
          </h1>
          <p className="mt-2 text-gray-600">Manage all delivery personnel in your system</p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-pink-600 hover:bg-pink-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Delivery Boy
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search delivery boys..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full lg:w-48">
              <SelectField
                label="Status"
                value={statusFilter}
                onValueChange={setStatusFilter}
                options={[
                  { value: 'all', label: 'All Status' },
                  { value: 'available', label: 'Available' },
                  { value: 'assigned', label: 'Assigned' },
                  { value: 'inactive', label: 'Inactive' }
                ]}
              />
            </div>
            <Button
              onClick={fetchDeliveryBoys}
              variant="outline"
              className="flex items-center justify-center w-full lg:w-auto"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg shadow border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 w-40 text-left font-semibold text-black uppercase tracking-wider">Name</th>
              <th className="px-3 py-2 w-32 text-left font-semibold text-black uppercase tracking-wider">Phone</th>
              <th className="px-3 py-2 w-44 text-left font-semibold text-black uppercase tracking-wider">Email</th>
              <th className="px-3 py-2 w-24 text-left font-semibold text-black uppercase tracking-wider">Status</th>
              <th className="px-3 py-2 w-24 text-left font-semibold text-black uppercase tracking-wider">Location</th>
              <th className="px-3 py-2 w-20 text-center font-semibold text-black uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredDeliveryBoys.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  No delivery boys found.
                </td>
              </tr>
            )}
            {filteredDeliveryBoys.map((boy) => (
              <tr key={boy.id} className="hover:bg-gray-100 transition-all duration-200 animate-fadeIn">
                <td className="px-3 py-2 truncate max-w-[160px]">{boy.name}</td>
                <td className="px-3 py-2 truncate max-w-[120px]">{boy.phoneNumber}</td>
                <td className="px-3 py-2 truncate max-w-[200px]">{boy.email}</td>
                <td className="px-3 py-2">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${boy.currentStatus === 'available' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>{boy.currentStatus}</span>
                </td>
                <td className="px-3 py-2 text-xs truncate max-w-[120px]">
                  {boy.location || <span className="text-gray-400">N/A</span>}
                </td>
                <td className="px-3 py-2 text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="inline-flex items-center p-1 rounded hover:bg-gray-200" title="Actions">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setSelectedDeliveryBoy(boy); setIsEditDialogOpen(true); }}>
                        <Edit className="h-4 w-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setSelectedDeliveryBoy(boy); setIsViewDialogOpen(true); }}>
                        <Eye className="h-4 w-4 mr-2" /> View
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={async () => {
                          await updateDeliveryBoyStatus(boy.id, 'available');
                          toast.success('Status updated to Available');
                          fetchDeliveryBoys();
                        }}
                        disabled={boy.currentStatus === 'available'}
                      >
                        <CheckCircle className="h-4 w-4 mr-2 text-green-600" /> Set as Available
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={async () => {
                          await updateDeliveryBoyStatus(boy.id, 'assigned');
                          toast.success('Status updated to Assigned');
                          fetchDeliveryBoys();
                        }}
                        disabled={boy.currentStatus === 'assigned'}
                      >
                        <UserCheck className="h-4 w-4 mr-2 text-blue-600" /> Set as Assigned
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={async () => {
                          await updateDeliveryBoyStatus(boy.id, 'inactive');
                          toast.success('Status updated to Inactive');
                          fetchDeliveryBoys();
                        }}
                        disabled={boy.currentStatus === 'inactive'}
                      >
                        <UserX className="h-4 w-4 mr-2 text-gray-600" /> Set as Inactive
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleSetLocation(boy)}
                      >
                        <MapPin className="h-4 w-4 mr-2 text-pink-600" /> Set Location
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteDeliveryBoy(boy.id)} className="text-red-600">
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-6 w-6 animate-spin text-pink-600 mr-2" />
            <span className="text-gray-600">Loading delivery boys...</span>
          </div>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Delivery Boy Details</DialogTitle>
          </DialogHeader>
          {selectedDeliveryBoy && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Name</label>
                  <p className="text-gray-900">{selectedDeliveryBoy.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <p className="text-gray-900">{selectedDeliveryBoy.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <p className="text-gray-900">{selectedDeliveryBoy.phoneNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedDeliveryBoy.currentStatus)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Location</label>
                  <p className="text-gray-900">{selectedDeliveryBoy.location || '-'}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Delivery Boy</DialogTitle>
          </DialogHeader>
          {selectedDeliveryBoy && (
            <EditDeliveryBoyForm
              deliveryBoy={selectedDeliveryBoy}
              onSave={handleUpdateDeliveryBoy}
              onCancel={() => setIsEditDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Delivery Boy</DialogTitle>
          </DialogHeader>
          <CreateDeliveryBoyForm
            onSave={handleCreateDeliveryBoy}
            onCancel={() => setIsCreateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Location Dialog */}
      <Dialog open={isLocationDialogOpen} onOpenChange={setIsLocationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Set Location</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <TextField
                label="Latitude"
                value={locationForm.latitude}
                onChange={(value) => setLocationForm((f) => ({ ...f, latitude: value }))}
                required
              />
              <TextField
                label="Longitude"
                value={locationForm.longitude}
                onChange={(value) => setLocationForm((f) => ({ ...f, longitude: value }))}
                required
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsLocationDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="button" className="bg-pink-600 hover:bg-pink-700" onClick={handleUpdateLocation}>
                Set Location
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Edit Form Component
interface EditDeliveryBoyFormProps {
  deliveryBoy: DeliveryBoy;
  onSave: (deliveryBoyId: string, data: UpdateDeliveryBoyData) => Promise<void>;
  onCancel: () => void;
}

const EditDeliveryBoyForm: React.FC<EditDeliveryBoyFormProps> = ({ deliveryBoy, onSave, onCancel }) => {
  const [formData, setFormData] = useState<UpdateDeliveryBoyData>({
    name: deliveryBoy.name,
    phoneNumber: deliveryBoy.phoneNumber,
    currentStatus: deliveryBoy.currentStatus,
    location: deliveryBoy.location || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(deliveryBoy.id, formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Name"
          value={formData.name || ''}
          onChange={(value) => setFormData({ ...formData, name: value })}
          required
        />
        <TextField
          label="Phone"
          value={formData.phoneNumber || ''}
          onChange={(value) => setFormData({ ...formData, phoneNumber: value })}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Status"
          value={formData.currentStatus || ''}
          onValueChange={(value) => setFormData({ ...formData, currentStatus: value as 'available' | 'assigned' | 'inactive' })}
          options={[
            { value: 'available', label: 'Available' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'inactive', label: 'Inactive' }
          ]}
        />
        <TextField
          label="Location"
          value={formData.location || ''}
          onChange={(value) => setFormData({ ...formData, location: value })}
          placeholder="Enter delivery boy location"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-pink-600 hover:bg-pink-700">
          Save Changes
        </Button>
      </div>
    </form>
  );
};

// Create Form Component
interface CreateDeliveryBoyFormProps {
  onSave: (data: CreateDeliveryBoyData) => Promise<void>;
  onCancel: () => void;
}

const CreateDeliveryBoyForm: React.FC<CreateDeliveryBoyFormProps> = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState<CreateDeliveryBoyData>({
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    currentStatus: 'available',
    location: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Name"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value })}
          required
        />
        <TextField
          label="Email"
          type="email"
          value={formData.email}
          onChange={(value) => setFormData({ ...formData, email: value })}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Phone"
          value={formData.phoneNumber}
          onChange={(value) => setFormData({ ...formData, phoneNumber: value })}
          required
        />
        <TextField
          label="Password"
          type="password"
          value={formData.password}
          onChange={(value) => setFormData({ ...formData, password: value })}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Status"
          value={formData.currentStatus}
          onValueChange={(value) => setFormData({ ...formData, currentStatus: value as 'available' | 'assigned' | 'inactive' })}
          options={[
            { value: 'available', label: 'Available' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'inactive', label: 'Inactive' }
          ]}
        />
        <TextField
          label="Location"
          value={formData.location}
          onChange={(value) => setFormData({ ...formData, location: value })}
          placeholder="Enter delivery boy location"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-pink-600 hover:bg-pink-700">
          Create Delivery Boy
        </Button>
      </div>
    </form>
  );
};

export default DeliveryBoys; 