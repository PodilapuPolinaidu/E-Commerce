import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Truck, 
  Home, 
  Package, 
  User, 
  LogOut, 
  Menu, 
  X,
  MapPin,
  Wifi,
  WifiOff,
  Bell,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';
import { updateDeliveryBoyStatus } from '@/lib/api';
import { apiService } from '@/lib/api';
import { DeliveryBoySidebar } from './DeliveryBoySidebar';
import { DeliveryBoyHeader } from './DeliveryBoyHeader';

interface DeliveryBoyLayoutProps {
  children: React.ReactNode;
}

export const DeliveryBoyLayout: React.FC<DeliveryBoyLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const [locationForm, setLocationForm] = useState<{ latitude: string; longitude: string }>({ latitude: '', longitude: '' });
  const [locationLoading, setLocationLoading] = useState(false);

  // Get delivery boy data from localStorage with error handling
  const deliveryBoyData = localStorage.getItem('deliveryBoyData');
  let deliveryBoy = null;
  
  try {
    if (deliveryBoyData && deliveryBoyData !== 'undefined' && deliveryBoyData !== 'null') {
      deliveryBoy = JSON.parse(deliveryBoyData);
    }
  } catch (error) {
    console.error('Error parsing delivery boy data:', error);
    // Clear invalid data
    localStorage.removeItem('deliveryBoyData');
    localStorage.removeItem('deliveryBoyToken');
  }

  // Redirect to login if no valid delivery boy data
  useEffect(() => {
    const token = localStorage.getItem('deliveryBoyToken');
    if (!deliveryBoy || !token) {
      navigate('/delivery-boy/login');
    }
  }, [deliveryBoy, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('deliveryBoyToken');
    localStorage.removeItem('deliveryBoyData');
    toast.success('Logged out successfully');
    navigate('/delivery-boy/login');
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    toast.success(`You are now ${!isOnline ? 'online' : 'offline'}`);
  };

  // Update handleUpdateLocation to handle both status and location
  const handleUpdateLocation = async (type: 'status' | 'location', value?: string) => {
    if (!deliveryBoy) return;
    setLocationLoading(true);
    try {
      if (type === 'status' && value) {
        await apiService.updateDeliveryBoyStatus(deliveryBoy.id, value);
        // Update localStorage and UI as needed
        const updated = { ...deliveryBoy, currentStatus: value };
        localStorage.setItem('deliveryBoyData', JSON.stringify(updated));
        toast.success(`Status updated to ${value}`);
        window.location.reload();
      } else if (type === 'location') {
        await apiService.updateDeliveryBoyLocation(deliveryBoy.id, {
          latitude: parseFloat(locationForm.latitude),
          longitude: parseFloat(locationForm.longitude),
        });
        setLocationForm({ latitude: '', longitude: '' });
        toast.success('Location updated successfully');
      }
    } catch (error) {
      toast.error('Update failed');
    } finally {
      setLocationLoading(false);
    }
  };

  const navigation = [
    { name: 'Dashboard', href: '/delivery-boy/dashboard', icon: Home },
    { name: 'Deliveries', href: '/delivery-boy/deliveries', icon: Package },
    { name: 'Profile', href: '/delivery-boy/profile', icon: User },
  ];

  // Simple fallback if there are issues
  if (!deliveryBoy) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center shadow-lg">
          <div className="w-16 h-16 bg-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Truck className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Loading...</h1>
          <p className="text-gray-600">Please wait while we load your dashboard.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <DeliveryBoySidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isOnline={isOnline}
        toggleOnlineStatus={toggleOnlineStatus}
        deliveryBoy={deliveryBoy}
        locationForm={locationForm}
        setLocationForm={setLocationForm}
        handleUpdateLocation={handleUpdateLocation}
        locationLoading={locationLoading}
      />
      <div className="flex-1 flex flex-col lg:ml-80">
        <DeliveryBoyHeader setSidebarOpen={setSidebarOpen} deliveryBoy={deliveryBoy} onLogout={handleLogout} />
        <main className="flex-1 p-4 overflow-auto">{children}</main>
      </div>
    </div>
  );
}; 