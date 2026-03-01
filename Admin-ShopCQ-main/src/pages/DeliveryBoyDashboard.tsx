import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Truck, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  LogOut, 
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface DeliveryBoyData {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
}

interface DeliveryAssignment {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  totalAmount: number;
  status: 'pending' | 'picked' | 'delivered' | 'cancelled';
  estimatedDeliveryTime: string;
  createdAt: string;
}

export const DeliveryBoyDashboard = () => {
  const [deliveryBoy, setDeliveryBoy] = useState<DeliveryBoyData | null>(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [deliveries, setDeliveries] = useState<DeliveryAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Get delivery boy data from localStorage
    const deliveryBoyData = localStorage.getItem('deliveryBoyData');
    const token = localStorage.getItem('deliveryBoyToken');
    
    if (!deliveryBoyData || !token) {
      toast.error('Please login first');
      navigate('/delivery-boy/login');
      return;
    }

    try {
      const parsedData = JSON.parse(deliveryBoyData);
      setDeliveryBoy(parsedData);
      
      // Load mock delivery assignments
      loadMockDeliveries();
    } catch (error) {
      console.error('Error parsing delivery boy data:', error);
      navigate('/delivery-boy/login');
    }
  }, [navigate]);

  const loadMockDeliveries = () => {
    // Mock delivery assignments
    const mockDeliveries: DeliveryAssignment[] = [
      {
        id: '1',
        orderNumber: 'ORD-2024-001',
        customerName: 'John Doe',
        customerPhone: '+919876543210',
        customerAddress: '123 Main Street, Delhi, India',
        totalAmount: 2500,
        status: 'pending',
        estimatedDeliveryTime: '30 mins',
        createdAt: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        orderNumber: 'ORD-2024-002',
        customerName: 'Jane Smith',
        customerPhone: '+919876543211',
        customerAddress: '456 Park Avenue, Mumbai, India',
        totalAmount: 1800,
        status: 'picked',
        estimatedDeliveryTime: '45 mins',
        createdAt: '2024-01-15T11:00:00Z'
      },
      {
        id: '3',
        orderNumber: 'ORD-2024-003',
        customerName: 'Mike Johnson',
        customerPhone: '+919876543212',
        customerAddress: '789 Lake Road, Bangalore, India',
        totalAmount: 3200,
        status: 'delivered',
        estimatedDeliveryTime: 'Delivered',
        createdAt: '2024-01-15T09:15:00Z'
      }
    ];
    
    setDeliveries(mockDeliveries);
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('deliveryBoyToken');
    localStorage.removeItem('deliveryBoyData');
    toast.success('Logged out successfully');
    navigate('/delivery-boy/login');
  };

  const handleAvailabilityToggle = (checked: boolean) => {
    setIsAvailable(checked);
    toast.success(`Marked as ${checked ? 'available' : 'unavailable'} for deliveries`);
  };

  const handleDeliveryStatusUpdate = (deliveryId: string, newStatus: DeliveryAssignment['status']) => {
    setDeliveries(prev => 
      prev.map(delivery => 
        delivery.id === deliveryId 
          ? { ...delivery, status: newStatus }
          : delivery
      )
    );
    
    const statusMessages = {
      picked: 'Order picked up successfully',
      delivered: 'Order delivered successfully',
      cancelled: 'Order cancelled'
    };
    
    toast.success(statusMessages[newStatus] || 'Status updated');
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending', icon: Clock },
      picked: { color: 'bg-blue-100 text-blue-800', label: 'Picked', icon: Package },
      delivered: { color: 'bg-green-100 text-green-800', label: 'Delivered', icon: CheckCircle },
      cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled', icon: XCircle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge className={config.color}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!deliveryBoy) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Delivery Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, {deliveryBoy.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Available for deliveries</span>
                <Switch
                  checked={isAvailable}
                  onCheckedChange={handleAvailabilityToggle}
                />
              </div>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Profile Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{deliveryBoy.email}</p>
                  <p className="text-xs text-gray-500">Email</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{deliveryBoy.phone}</p>
                  <p className="text-xs text-gray-500">Phone</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <AlertCircle className="h-4 w-4 text-gray-400" />
                <div>
                  <Badge className="bg-green-100 text-green-800">
                    {deliveryBoy.status}
                  </Badge>
                  <p className="text-xs text-gray-500 mt-1">Status</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Assignments */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Delivery Assignments</h2>
            <Badge className="bg-pink-100 text-pink-800">
              {deliveries.length} assignments
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {deliveries.map((delivery) => (
              <Card key={delivery.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{delivery.orderNumber}</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">
                        ₹{delivery.totalAmount.toLocaleString()}
                      </p>
                    </div>
                    {getStatusBadge(delivery.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{delivery.customerName}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                      <Phone className="h-3 w-3" />
                      <span>{delivery.customerPhone}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <p className="text-sm text-gray-600 flex-1">
                      {delivery.customerAddress}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Est. delivery: {delivery.estimatedDeliveryTime}
                    </span>
                    <span className="text-gray-500">
                      {new Date(delivery.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  {delivery.status === 'pending' && (
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleDeliveryStatusUpdate(delivery.id, 'picked')}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Mark as Picked
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeliveryStatusUpdate(delivery.id, 'cancelled')}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                  
                  {delivery.status === 'picked' && (
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleDeliveryStatusUpdate(delivery.id, 'delivered')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Mark as Delivered
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {deliveries.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No delivery assignments</h3>
                <p className="text-gray-600">
                  You don't have any delivery assignments at the moment.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryBoyDashboard; 