import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { getDeliveries, getDeliveryById, deleteDelivery, updateDeliveryStatus, updateDeliveryLocation } from '@/lib/api';
import { Eye, Edit, Trash2, RefreshCw, CheckCircle, XCircle } from 'lucide-react';

// Dummy API endpoints for demonstration
const DELIVERIES_API = '/deliveries';
const ORDERS_API = '/orders/admin';
const DELIVERY_BOYS_API = '/delivery-boys';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    orderId: '',
    deliveryBoyId: '',
    pickupLatitude: '',
    pickupLongitude: '',
    deliveryLatitude: '',
    deliveryLongitude: '',
    notes: '',
    deliveryFee: '',
    status: 'assigned',
  });
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [editForm, setEditForm] = useState(null);

  // Fetch deliveries
  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const data = await getDeliveries();
      setDeliveries(data);
    } catch (e) {
      toast.error('Failed to fetch deliveries');
    } finally {
      setLoading(false);
    }
  };

  // Fetch orders and delivery boys for dropdowns
  const fetchDropdowns = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const [ordersRes, boysRes] = await Promise.all([
        fetch(ORDERS_API, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(DELIVERY_BOYS_API, { headers: { 'Authorization': `Bearer ${token}` } }),
      ]);
      let ordersData = [];
      let boysData = [];
      if (ordersRes.ok) {
        ordersData = await ordersRes.json();
        if (!Array.isArray(ordersData)) ordersData = [];
      }
      if (boysRes.ok) {
        boysData = await boysRes.json();
        if (!Array.isArray(boysData)) boysData = [];
      }
      setOrders(ordersData);
      setDeliveryBoys(boysData);
      if (!ordersRes.ok || !boysRes.ok) throw new Error('Failed to fetch dropdown data');
    } catch (e) {
      setOrders([]);
      setDeliveryBoys([]);
      toast.error('Failed to fetch dropdown data');
    }
  };

  useEffect(() => {
    fetchDeliveries();
    fetchDropdowns();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle assign delivery
  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(DELIVERIES_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          orderId: Number(form.orderId),
          deliveryBoyId: Number(form.deliveryBoyId),
          pickupLatitude: form.pickupLatitude ? Number(form.pickupLatitude) : null,
          pickupLongitude: form.pickupLongitude ? Number(form.pickupLongitude) : null,
          deliveryLatitude: form.deliveryLatitude ? Number(form.deliveryLatitude) : null,
          deliveryLongitude: form.deliveryLongitude ? Number(form.deliveryLongitude) : null,
          deliveryFee: form.deliveryFee ? Number(form.deliveryFee) : null,
        }),
      });
      if (!res.ok) throw new Error('Failed to assign delivery');
      toast.success('Delivery assigned successfully');
      setOpen(false);
      setForm({
        orderId: '',
        deliveryBoyId: '',
        pickupLatitude: '',
        pickupLongitude: '',
        deliveryLatitude: '',
        deliveryLongitude: '',
        notes: '',
        deliveryFee: '',
        status: 'assigned',
      });
      fetchDeliveries();
    } catch (e) {
      toast.error(e.message || 'Failed to assign delivery');
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full p-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">Deliveries</h1>
          <p className="mt-2 text-gray-600">Manage and assign deliveries to delivery boys</p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="bg-pink-600 hover:bg-pink-700 text-white rounded shadow flex items-center"
        >
          Assign Delivery
        </Button>
      </div>
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Delivery List</h3>
          <p className="mt-1 text-sm text-gray-500">Track and manage all deliveries</p>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 w-12 text-left font-semibold text-black uppercase tracking-wider">ID</th>
                  <th className="px-3 py-2 w-32 text-left font-semibold text-black uppercase tracking-wider">Order</th>
                  <th className="px-3 py-2 w-32 text-left font-semibold text-black uppercase tracking-wider">Delivery Boy</th>
                  <th className="px-3 py-2 w-20 text-left font-semibold text-black uppercase tracking-wider">Status</th>
                  <th className="px-3 py-2 w-36 text-left font-semibold text-black uppercase tracking-wider">Status Action</th>
                  <th className="px-3 py-2 w-16 text-left font-semibold text-black uppercase tracking-wider">Fee</th>
                  <th className="px-3 py-2 w-32 text-left font-semibold text-black uppercase tracking-wider">Assigned At</th>
                  <th className="px-3 py-2 w-28 text-center font-semibold text-black uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {deliveries.length === 0 ? (
                  <tr><td colSpan={8} className="text-center p-4 text-gray-500">No deliveries found.</td></tr>
                ) : (
                  deliveries.map((d) => {
                    const order = orders.find((o) => o.id === d.orderId);
                    const deliveryBoy = deliveryBoys.find((b) => b.id === d.deliveryBoyId);
                    return (
                      <tr key={d.id} className="hover:bg-gray-100 transition-all duration-200 animate-fadeIn">
                        <td className="px-3 py-2 font-medium text-gray-900">{d.id}</td>
                        <td className="px-3 py-2">
                          <div className="truncate max-w-[120px]">{order ? order.orderNumber || order.id : d.orderId}</div>
                          <div className="text-xs text-gray-500 truncate max-w-[120px]">{order?.customerName || order?.user?.name || ''}</div>
                        </td>
                        <td className="px-3 py-2">
                          <div className="truncate max-w-[120px]">{deliveryBoy ? deliveryBoy.name : d.deliveryBoyId}</div>
                          <div className="text-xs text-gray-500 truncate max-w-[120px]">{deliveryBoy?.phoneNumber || ''}</div>
                        </td>
                        <td className="px-3 py-2">{d.status}</td>
                        <td className="px-3 py-2">
                          <Button size="sm" variant={d.status === 'assigned' ? 'outline' : 'default'} disabled={statusUpdating} onClick={async () => {
                            setStatusUpdating(true);
                            try {
                              await updateDeliveryStatus(d.id, d.status === 'assigned' ? 'delivered' : 'assigned');
                              toast.success('Status updated');
                              fetchDeliveries();
                            } catch (e) {
                              toast.error('Failed to update status');
                            } finally {
                              setStatusUpdating(false);
                            }
                          }} className="w-full flex items-center justify-center gap-1">
                            {d.status === 'assigned' ? <><CheckCircle className="h-4 w-4 text-green-600" /><span className="hidden md:inline">Mark Delivered</span></> : <><XCircle className="h-4 w-4 text-gray-400" /><span className="hidden md:inline">Mark Assigned</span></>}
                          </Button>
                        </td>
                        <td className="px-3 py-2">₹{d.deliveryFee}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{d.assignedAt ? new Date(d.assignedAt).toLocaleString() : '-'}</td>
                        <td className="px-3 py-2 text-center flex gap-1 justify-center">
                          <Button size="icon" variant="outline" title="View" onClick={async () => {
                            const details = await getDeliveryById(d.id);
                            setSelectedDelivery(details);
                            setIsViewDialogOpen(true);
                          }}><Eye className="h-4 w-4" /></Button>
                          <Button size="icon" variant="outline" title="Edit" onClick={() => {
                            setEditForm(d);
                            setIsEditDialogOpen(true);
                          }}><Edit className="h-4 w-4" /></Button>
                          <Button size="icon" variant="destructive" title="Delete" onClick={() => {
                            setSelectedDelivery(d);
                            setIsDeleteDialogOpen(true);
                          }}><Trash2 className="h-4 w-4" /></Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Assign Delivery Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg w-full">
          <DialogHeader>
            <DialogTitle>Assign Delivery</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAssign} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 font-medium">Order</label>
                <select name="orderId" value={form.orderId} onChange={handleChange} required className="w-full border rounded p-2">
                  <option value="">Select Order</option>
                  {Array.isArray(orders) && orders.map((o) => (
                    <option key={o.id} value={o.id}>#{o.id} {o.customerName || ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-1 font-medium">Delivery Boy</label>
                <select name="deliveryBoyId" value={form.deliveryBoyId} onChange={handleChange} required className="w-full border rounded p-2">
                  <option value="">Select Delivery Boy</option>
                  {Array.isArray(deliveryBoys) && deliveryBoys.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.phoneNumber})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 font-medium">Pickup Latitude</label>
                <Input name="pickupLatitude" value={form.pickupLatitude} onChange={handleChange} required type="number" step="any" />
              </div>
              <div>
                <label className="block mb-1 font-medium">Pickup Longitude</label>
                <Input name="pickupLongitude" value={form.pickupLongitude} onChange={handleChange} required type="number" step="any" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 font-medium">Delivery Latitude</label>
                <Input name="deliveryLatitude" value={form.deliveryLatitude} onChange={handleChange} required type="number" step="any" />
              </div>
              <div>
                <label className="block mb-1 font-medium">Delivery Longitude</label>
                <Input name="deliveryLongitude" value={form.deliveryLongitude} onChange={handleChange} required type="number" step="any" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 font-medium">Delivery Fee</label>
                <Input name="deliveryFee" value={form.deliveryFee} onChange={handleChange} required type="number" min="0" />
              </div>
              <div>
                <label className="block mb-1 font-medium">Notes</label>
                <Input name="notes" value={form.notes} onChange={handleChange} />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="submit" className="bg-pink-600 hover:bg-pink-700 text-white">Assign</Button>
              <DialogClose asChild>
                <Button type="button" variant="ghost">Cancel</Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Delivery Details</DialogTitle>
          </DialogHeader>
          {selectedDelivery && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700">Order</label><p className="text-gray-900">{selectedDelivery.orderId}</p></div>
                <div><label className="text-sm font-medium text-gray-700">Delivery Boy</label><p className="text-gray-900">{selectedDelivery.deliveryBoyId}</p></div>
                <div><label className="text-sm font-medium text-gray-700">Status</label><p className="text-gray-900">{selectedDelivery.status}</p></div>
                <div><label className="text-sm font-medium text-gray-700">Fee</label><p className="text-gray-900">₹{selectedDelivery.deliveryFee}</p></div>
                <div><label className="text-sm font-medium text-gray-700">Pickup</label><p className="text-gray-900">{selectedDelivery.pickupLatitude}, {selectedDelivery.pickupLongitude}</p></div>
                <div><label className="text-sm font-medium text-gray-700">Delivery</label><p className="text-gray-900">{selectedDelivery.deliveryLatitude}, {selectedDelivery.deliveryLongitude}</p></div>
                <div className="col-span-2"><label className="text-sm font-medium text-gray-700">Notes</label><p className="text-gray-900">{selectedDelivery.notes}</p></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Delivery</DialogTitle>
          </DialogHeader>
          {editForm && (
            <form onSubmit={async (e) => {
              e.preventDefault();
              const payload = {
                id: editForm.id,
                pickupLatitude: editForm.pickupLatitude !== '' ? Number(editForm.pickupLatitude) : null,
                pickupLongitude: editForm.pickupLongitude !== '' ? Number(editForm.pickupLongitude) : null,
                deliveryLatitude: editForm.deliveryLatitude !== '' ? Number(editForm.deliveryLatitude) : null,
                deliveryLongitude: editForm.deliveryLongitude !== '' ? Number(editForm.deliveryLongitude) : null,
              };
              console.log('Edit payload:', payload);
              try {
                await updateDeliveryLocation(
                  payload.id,
                  payload.pickupLatitude,
                  payload.pickupLongitude,
                  payload.deliveryLatitude,
                  payload.deliveryLongitude
                );
                toast.success('Delivery updated');
                setIsEditDialogOpen(false);
                fetchDeliveries();
              } catch (e) {
                toast.error('Failed to update delivery');
              }
            }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 font-medium">Pickup Latitude</label>
                  <Input value={editForm.pickupLatitude} onChange={e => setEditForm({ ...editForm, pickupLatitude: e.target.value })} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Pickup Longitude</label>
                  <Input value={editForm.pickupLongitude} onChange={e => setEditForm({ ...editForm, pickupLongitude: e.target.value })} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Delivery Latitude</label>
                  <Input value={editForm.deliveryLatitude} onChange={e => setEditForm({ ...editForm, deliveryLatitude: e.target.value })} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Delivery Longitude</label>
                  <Input value={editForm.deliveryLongitude} onChange={e => setEditForm({ ...editForm, deliveryLongitude: e.target.value })} required />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-pink-600 hover:bg-pink-700">Save Changes</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Delivery</DialogTitle>
          </DialogHeader>
          <div>Are you sure you want to delete this delivery?</div>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={async () => {
              try {
                await deleteDelivery(selectedDelivery.id);
                toast.success('Delivery deleted');
                setIsDeleteDialogOpen(false);
                fetchDeliveries();
              } catch (e) {
                toast.error('Failed to delete delivery');
              }
            }}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 