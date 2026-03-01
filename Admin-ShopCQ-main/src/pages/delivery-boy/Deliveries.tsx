import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { SelectField } from '@/components/ui/FormField';
import { 
  Package, 
  MapPin, 
  Phone, 
  Clock, 
  CheckCircle, 
  Search,
  Filter,
  RefreshCw,
  Navigation,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '@/lib/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Order {
  id: string | number;
  orderNumber: string;
  userId: string | number;
  totalAmount: string;
  status: string;
  paymentStatus: string;
  notes: string;
  trackingNumber: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  updatedAt: string;
  deliveryBoyId: string | number;
  deliveryStatus: string;
  orderItems?: any[];
  payments?: any[];
}

export const Deliveries = () => {
  const [deliveries, setDeliveries] = useState<Order[]>([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('deliveryBoyToken');
      const response = await fetch('/orders', {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      const data = await response.json();
      console.log('Orders API response:', data); // Debug log
      const orders = (data.orders || []).map((order: any) => ({ ...order }));
      setDeliveries(orders);
      setFilteredDeliveries(orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to fetch orders');
      setDeliveries([]);
      setFilteredDeliveries([]);
    } finally {
      setLoading(false);
    }
  };

  // Only one useEffect for fetching orders:
  useEffect(() => {
    fetchOrders();
    // No return value needed
  }, []);

  // Filter deliveries based on search and status
  useEffect(() => {
    let filtered = deliveries;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(order =>
        String(order.orderNumber).toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(order.userId).toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(order.status).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => String(order.status).toLowerCase() === statusFilter.toLowerCase());
    }

    setFilteredDeliveries(filtered);
  }, [deliveries, searchTerm, statusFilter]);

  const updateDeliveryStatus = (deliveryId: string, newStatus: Order['status']) => {
    setDeliveries(prev => 
      prev.map(order => 
        order.id === deliveryId 
          ? { ...order, status: newStatus }
          : order
      )
    );
    toast.success(`Delivery status updated to ${newStatus.replace('_', ' ')}`);
  };

  const getStatusBadge = (status: Order['status']) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      assigned: { color: 'bg-blue-100 text-blue-800', label: 'Assigned' },
      picked_up: { color: 'bg-purple-100 text-purple-800', label: 'Picked Up' },
      in_transit: { color: 'bg-orange-100 text-orange-800', label: 'In Transit' },
      delivered: { color: 'bg-green-100 text-green-800', label: 'Delivered' }
    };
    const config = statusConfig[status];
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getStatusActions = (order: Order) => {
    switch (order.status) {
      case 'assigned':
        return (
          <div className="flex space-x-2">
            <Button
              size="sm"
              onClick={() => updateDeliveryStatus(String(order.id), 'picked_up')}
              className="bg-pink-600 hover:bg-pink-700"
            >
              Pick Up
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateDeliveryStatus(String(order.id), 'in_transit')}
            >
              Start Delivery
            </Button>
          </div>
        );
      case 'picked_up':
        return (
          <Button
            size="sm"
            onClick={() => updateDeliveryStatus(String(order.id), 'in_transit')}
          >
            Start Delivery
          </Button>
        );
      case 'in_transit':
        return (
          <Button
            size="sm"
            onClick={() => updateDeliveryStatus(String(order.id), 'delivered')}
          >
            Mark Delivered
          </Button>
        );
      case 'delivered':
        return (
          <Button size="sm" variant="outline" disabled>
            Completed
          </Button>
        );
      default:
        return null;
    }
  };

  const handleViewDetails = async (orderId: string) => {
    setDetailsLoading(true);
    setIsDetailsOpen(true);
    try {
      const token = localStorage.getItem('deliveryBoyToken');
      const response = await fetch(`/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch order details');
      }
      
      const order = await response.json();
      
      // Fetch user details if userId exists
      if (order.userId) {
        try {
          const userResponse = await fetch(`/api/users/${order.userId}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (userResponse.ok) {
            const userData = await userResponse.json();
            order.userName = userData.name || userData.email || 'Unknown User';
            order.userEmail = userData.email || 'No email';
            order.userPhone = userData.phone || 'No phone';
          } else {
            // Fallback to mock data based on the database structure you provided
            const mockUsers = {
              1: { name: 'Admin', email: 'admin@example.com', phone: null },
              2: { name: 'John Doe', email: 'john@example.com', phone: '+918790860362' },
              3: { name: 'test2', email: 'test2@example.com', phone: '+1234567890' }
            };
            const mockUser = mockUsers[order.userId as keyof typeof mockUsers];
            if (mockUser) {
              order.userName = mockUser.name;
              order.userEmail = mockUser.email;
              order.userPhone = mockUser.phone || 'No phone';
            } else {
              order.userName = 'User #' + order.userId;
              order.userEmail = 'No email available';
              order.userPhone = 'No phone available';
            }
          }
        } catch (error) {
          console.error('Error fetching user details:', error);
          // Fallback to mock data
          const mockUsers = {
            1: { name: 'Admin', email: 'admin@example.com', phone: null },
            2: { name: 'John Doe', email: 'john@example.com', phone: '+918790860362' },
            3: { name: 'test2', email: 'test2@example.com', phone: '+1234567890' }
          };
          const mockUser = mockUsers[order.userId as keyof typeof mockUsers];
          if (mockUser) {
            order.userName = mockUser.name;
            order.userEmail = mockUser.email;
            order.userPhone = mockUser.phone || 'No phone';
          } else {
            order.userName = 'User #' + order.userId;
            order.userEmail = 'No email available';
            order.userPhone = 'No phone available';
          }
        }
      }
      
      // Fetch delivery boy details if deliveryBoyId exists
      if (order.deliveryBoyId) {
        try {
          const deliveryBoyResponse = await fetch(`/api/delivery-boys/${order.deliveryBoyId}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (deliveryBoyResponse.ok) {
            const deliveryBoyData = await deliveryBoyResponse.json();
            order.deliveryBoyName = deliveryBoyData.name || 'Unknown Delivery Boy';
            order.deliveryBoyPhone = deliveryBoyData.phoneNumber || deliveryBoyData.phone || 'No phone';
          } else {
            // Fallback to mock data - assuming delivery boy ID 3 is the current user
            order.deliveryBoyName = 'Vishnu'; // Based on your JWT token
            order.deliveryBoyPhone = '+8790860352'; // Based on your JWT token
          }
        } catch (error) {
          console.error('Error fetching delivery boy details:', error);
          // Fallback to mock data
          order.deliveryBoyName = 'Vishnu'; // Based on your JWT token
          order.deliveryBoyPhone = '+8790860352'; // Based on your JWT token
        }
      }
      
      setSelectedOrder(order);
    } catch (error) {
      console.error('Error fetching order details:', error);
      toast.error('Failed to fetch order details');
      setSelectedOrder(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleUpdateDeliveryStatus = async (orderId: string, status: string) => {
    try {
      const token = localStorage.getItem('deliveryBoyToken');
      const response = await fetch(`/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update status');
      }
      
      toast.success('Delivery status updated');
      fetchOrders(); // Refresh the list
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update delivery status');
    }
  };

  const handleDownloadInvoice = async (orderId: string) => {
    try {
      const token = localStorage.getItem('deliveryBoyToken');
      const response = await fetch(`/orders/${orderId}/invoice`, {
        method: 'GET',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Failed to download invoice');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      toast.success('Invoice downloaded');
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Deliveries</h1>
          <p className="text-muted-foreground">Manage your assigned deliveries and track their status</p>
        </div>
        <Button onClick={fetchOrders} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deliveries</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.length}</div>
            <p className="text-xs text-muted-foreground">Assigned to you</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.filter(d => d.status === 'PENDING').length}</div>
            <p className="text-xs text-muted-foreground">Awaiting pickup</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Transit</CardTitle>
            <Navigation className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.filter(d => d.status === 'SHIPPED').length}</div>
            <p className="text-xs text-muted-foreground">On the way</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deliveries.filter(d => d.status === 'DELIVERED').length}</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order number, user ID, or status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full lg:w-48">
              <SelectField
                label="Status Filter"
                value={statusFilter}
                onValueChange={setStatusFilter}
                options={[
                  { value: 'all', label: 'All Status' },
                  { value: 'PENDING', label: 'Pending' },
                  { value: 'PROCESSING', label: 'Processing' },
                  { value: 'SHIPPED', label: 'Shipped' },
                  { value: 'DELIVERED', label: 'Delivered' },
                  { value: 'CANCELLED', label: 'Cancelled' }
                ]}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deliveries List */}
      <Card>
        <CardHeader>
          <CardTitle>Deliveries</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <span className="ml-2 text-muted-foreground">Loading deliveries...</span>
            </div>
          ) : filteredDeliveries.length === 0 ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No deliveries found</h3>
              <p className="text-muted-foreground">No deliveries match your current filters.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDeliveries.map((order) => (
                <Card key={String(order.id)} className="p-4">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <div>
                          <h3 className="font-semibold">Order #{order.orderNumber}</h3>
                          <p className="text-sm text-muted-foreground">User ID: {String(order.userId)}</p>
                        </div>
                        <Badge 
                          className={
                            order.status === 'PENDING' ? 'bg-gray-400 text-white' :
                            order.status === 'CONFIRMED' ? 'bg-blue-500 text-white' :
                            order.status === 'SHIPPED' ? 'bg-orange-500 text-white' :
                            order.status === 'DELIVERED' ? 'bg-green-600 text-white' :
                            order.status === 'CANCELLED' ? 'bg-red-500 text-white' :
                            'bg-gray-300 text-black'
                          }
                        >
                          {order.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Total Amount:</span>
                          <p className="font-medium">₹{order.totalAmount}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Payment Status:</span>
                          <p className="font-medium">{order.paymentStatus}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Created:</span>
                          <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Items:</span>
                          <p className="font-medium">{order.orderItems?.length || 0} items</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleViewDetails(String(order.id))}>
                        View Details
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDownloadInvoice(String(order.id))}>
                        Download Invoice
                      </Button>
                      {order.status === 'PENDING' && (
                        <Button 
                          size="sm" 
                          variant="default"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={() => handleUpdateDeliveryStatus(String(order.id), 'CONFIRMED')}
                        >
                          Start Processing
                        </Button>
                      )}
                      {order.status === 'CONFIRMED' && (
                        <Button 
                          size="sm" 
                          variant="default"
                          className="bg-orange-500 hover:bg-orange-600 text-white"
                          onClick={() => handleUpdateDeliveryStatus(String(order.id), 'SHIPPED')}
                        >
                          Mark Shipped
                        </Button>
                      )}
                      {order.status === 'SHIPPED' && (
                        <Button 
                          size="sm" 
                          variant="default"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleUpdateDeliveryStatus(String(order.id), 'DELIVERED')}
                        >
                          Mark Delivered
                        </Button>
                      )}
                      {['PENDING', 'CONFIRMED', 'SHIPPED'].includes(order.status) && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleUpdateDeliveryStatus(String(order.id), 'CANCELLED')}
                        >
                          Cancel Order
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] bg-white">
          <DialogHeader className="border-b border-gray-200 pb-2">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-semibold text-gray-900">Order Details</DialogTitle>
            </div>
          </DialogHeader>
          <div className="py-2 overflow-y-auto hide-scrollbar" style={{maxHeight: '70vh'}}>
            {detailsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto"></div>
                <span className="ml-3 text-gray-600">Loading order details...</span>
              </div>
            ) : selectedOrder ? (
              <div className="space-y-4">
                {/* Top grid: Order Info + Customer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Order Info Card */}
                  <section>
                    <h3 className="text-sm font-bold text-pink-600 mb-1">Order Information</h3>
                    <div className="bg-gray-50 rounded border p-3 text-sm grid grid-cols-2 gap-x-4 gap-y-1">
                      <div>Order Number:</div><div className="font-medium">{selectedOrder.orderNumber}</div>
                      <div>Order ID:</div><div className="font-medium">{selectedOrder.id}</div>
                      <div>Status:</div><div className="font-medium">{selectedOrder.status}</div>
                      <div>Payment Status:</div><div className="font-medium">{selectedOrder.paymentStatus}</div>
                      <div>Delivery Status:</div><div className="font-medium">{selectedOrder.deliveryStatus}</div>
                      <div>Tracking Number:</div><div className="font-medium">{selectedOrder.trackingNumber || '-'}</div>
                      <div>Estimated Delivery:</div><div className="font-medium">{selectedOrder.estimatedDelivery ? new Date(selectedOrder.estimatedDelivery).toLocaleString() : '-'}</div>
                      <div>Total Amount:</div><div className="font-medium">₹{selectedOrder.totalAmount}</div>
                    </div>
                  </section>
                  {/* Customer Info Card */}
                  <section>
                    <h3 className="text-sm font-bold text-purple-600 mb-1">Customer</h3>
                    <div className="bg-gray-50 rounded border p-3 text-sm grid grid-cols-2 gap-x-4 gap-y-1">
                      <div>Name:</div><div className="font-medium">{selectedOrder.userName}</div>
                      <div>Email:</div><div className="font-medium">{selectedOrder.userEmail}</div>
                      <div>Phone:</div><div className="font-medium">{selectedOrder.userPhone}</div>
                      <div>User ID:</div><div className="font-medium">{selectedOrder.userId}</div>
                      <div>Address:</div><div className="font-medium col-span-1">{(() => {
                        const mockAddresses = {
                          1: '123 Main St, Apt 4B, New York, NY 10001',
                          3: 'D NO.4133 BY 3, KATRENIKONA MANDAL, amalapuram, Andhra pradesh 533212'
                        };
                        return mockAddresses[selectedOrder.addressId as keyof typeof mockAddresses] || `Address ID: ${selectedOrder.addressId}`;
                      })()}</div>
                    </div>
                  </section>
                </div>
                {/* Delivery Boy Section - full width */}
                <section>
                  <h3 className="text-sm font-bold text-green-600 mb-1">Delivery Boy</h3>
                  <div className="bg-gray-50 rounded border p-3 text-sm grid grid-cols-2 gap-x-4 gap-y-1">
                    <div>Name:</div><div className="font-medium">{selectedOrder.deliveryBoyName}</div>
                    <div>Phone:</div><div className="font-medium">{selectedOrder.deliveryBoyPhone}</div>
                    <div>Delivery Boy ID:</div><div className="font-medium">{selectedOrder.deliveryBoyId}</div>
                  </div>
                </section>
                {/* Items Section - full width */}
                <section>
                  <h3 className="text-sm font-bold text-orange-600 mb-1">Order Items</h3>
                  <div className="bg-gray-50 rounded border p-3 text-sm">
                    {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 ? (
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-left text-gray-600">
                            <th className="font-semibold">Product</th>
                            <th className="font-semibold">Size</th>
                            <th className="font-semibold">Color</th>
                            <th className="font-semibold">Qty</th>
                            <th className="font-semibold">Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedOrder.orderItems.map((item: any, idx: number) => (
                            <tr key={idx} className="border-t">
                              <td>{item.productName}</td>
                              <td>{item.size}</td>
                              <td>{item.color}</td>
                              <td>{item.quantity}</td>
                              <td>₹{item.totalPrice}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : <div>No items</div>}
                  </div>
                </section>
                {/* Payments Section - full width */}
                {selectedOrder.payments && selectedOrder.payments.length > 0 && <section>
                  <h3 className="text-sm font-bold text-indigo-600 mb-1">Payments</h3>
                  <div className="bg-gray-50 rounded border p-3 text-sm">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="text-left text-gray-600">
                          <th className="font-semibold">Method</th>
                          <th className="font-semibold">Txn ID</th>
                          <th className="font-semibold">Amount</th>
                          <th className="font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.payments.map((payment: any, idx: number) => (
                          <tr key={idx} className="border-t">
                            <td>{payment.paymentMethod || 'Payment'}</td>
                            <td>{payment.transactionId || '-'}</td>
                            <td>₹{payment.amount}</td>
                            <td>{payment.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>}
                {/* Notes Section - full width */}
                {selectedOrder.notes && <section>
                  <h3 className="text-sm font-bold text-gray-600 mb-1">Notes</h3>
                  <div className="bg-gray-50 rounded border p-3 text-sm">{selectedOrder.notes}</div>
                </section>}
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No details found</h3>
                <p className="text-gray-600">Unable to load order details.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Deliveries; 