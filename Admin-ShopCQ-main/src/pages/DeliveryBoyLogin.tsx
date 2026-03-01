import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService, DeliveryBoyLoginCredentials } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const DeliveryBoyLogin = () => {
  const [credentials, setCredentials] = useState<DeliveryBoyLoginCredentials>({
    phoneNumber: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credentials.phoneNumber || !credentials.password) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.deliveryBoyLogin(credentials);
      
      console.log('Login response:', response);
      
      // Handle different response structures
      let deliveryBoyData;
      let token;
      
      if (response.token && response.deliveryBoy) {
        // Standard response structure
        token = response.token;
        deliveryBoyData = response.deliveryBoy;
      } else if (response.token && response.deliveryBoy?.id) {
        // Backend returns delivery boy data directly
        token = response.token;
        deliveryBoyData = response.deliveryBoy;
      } else {
        // Fallback - try to extract from response
        token = response.token || 'mock-token';
        deliveryBoyData = response.deliveryBoy || response;
      }
      
      // Store the delivery boy token
      localStorage.setItem('deliveryBoyToken', token);
      localStorage.setItem('deliveryBoyData', JSON.stringify(deliveryBoyData));
      
      console.log('Stored in localStorage:', {
        token: token,
        deliveryBoyData: deliveryBoyData
      });
      
      toast.success('Login successful!');
      navigate('/delivery-boy/dashboard');
    } catch (error: any) {
      console.error('Login failed:', error);
      
      if (error.response?.status === 401) {
        toast.error('Invalid phone number or password. Using demo mode.');
        // Fallback to mock login for demo purposes
        localStorage.setItem('deliveryBoyToken', 'mock-token');
        localStorage.setItem('deliveryBoyData', JSON.stringify({
          id: '1',
          name: 'Rahul Kumar',
          email: 'rahul@delivery.com',
          phoneNumber: credentials.phoneNumber,
          currentStatus: 'available',
          location: 'Hyderabad, Telangana'
        }));
        toast.success('Demo login successful! You can explore the delivery boy interface.');
        navigate('/delivery-boy/dashboard');
      } else if (error.response?.status === 404) {
        toast.error('Delivery boy login endpoint not found. Using demo mode.');
        // Mock successful login for demo
        localStorage.setItem('deliveryBoyToken', 'mock-token');
        localStorage.setItem('deliveryBoyData', JSON.stringify({
          id: '1',
          name: 'Rahul Kumar',
          email: 'rahul@delivery.com',
          phoneNumber: credentials.phoneNumber,
          currentStatus: 'available',
          location: 'Hyderabad, Telangana'
        }));
        toast.success('Demo login successful!');
        navigate('/delivery-boy/dashboard');
      } else {
        toast.error('Login failed. Using demo mode instead.');
        // Fallback to mock login
        localStorage.setItem('deliveryBoyToken', 'mock-token');
        localStorage.setItem('deliveryBoyData', JSON.stringify({
          id: '1',
          name: 'Rahul Kumar',
          email: 'rahul@delivery.com',
          phoneNumber: credentials.phoneNumber,
          currentStatus: 'available',
          location: 'Hyderabad, Telangana'
        }));
        toast.success('Demo login successful!');
        navigate('/delivery-boy/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-white py-8 px-2">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-pink-100 items-stretch">
        {/* Left: Login Card with Logo and Fields */}
        <div className="flex-1 flex flex-col justify-center items-center p-8">
          <div className="w-full max-w-md mx-auto bg-gray-50 rounded-2xl shadow-lg p-8">
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border border-pink-200 mb-4">
                <img src="/images/Qshop.png" alt="Qshop Logo" className="h-12 w-12 object-contain" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Delivery Boy Login</h2>
              <p className="text-gray-600">Sign in to access your delivery dashboard</p>
          </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <input
                id="phoneNumber"
                type="tel"
                  placeholder=" "
                value={credentials.phoneNumber}
                onChange={(e) => setCredentials({ ...credentials, phoneNumber: e.target.value })}
                  className="peer w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-500 transition placeholder-transparent text-gray-900"
                required
              />
                <label htmlFor="phoneNumber" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none transition-all duration-200 peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-500 bg-white px-1">
                  Phone Number
                </label>
            </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder=" "
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="peer w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-500 transition placeholder-transparent text-gray-900 pr-10"
                  required
                />
                <label htmlFor="password" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none transition-all duration-200 peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:text-gray-500 bg-white px-1">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-500 focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            <Button
              type="submit"
              disabled={loading}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-full shadow-md transition-transform duration-150 hover:scale-105 focus:ring-2 focus:ring-pink-400 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
          </div>
        </div>
        {/* Right: Illustration */}
        <div className="flex-1 bg-pink-50 rounded-2xl flex items-center justify-center">
          <img src="/images/land2.jpg" alt="Delivery Illustration" className="w-full h-full object-cover rounded-2xl" />
          </div>
          </div>
    </div>
  );
};

export default DeliveryBoyLogin; 