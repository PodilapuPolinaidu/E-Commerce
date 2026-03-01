import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Package, Heart, Settings, LogOut, Edit } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useAuth } from '../contexts/AuthContext';
import { checkoutAPI, Order, addressAPI, UserAddress, wishlistAPI, ordersAPI } from '../api';
import { toast } from 'sonner';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [editingAddress, setEditingAddress] = useState<Partial<UserAddress>>({});
  const [wishlist, setWishlist] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address || ''
      });
      fetchOrders();
      fetchAddresses();
      fetchWishlist();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const ordersData = await checkoutAPI.getOrders();
      setOrders(ordersData);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await addressAPI.getAddresses();
      setAddresses(res);
    } catch (e) {
      setAddresses([]);
    }
  };

  const fetchWishlist = async () => {
    try {
      const res = await wishlistAPI.getWishlist();
      setWishlist(res as any[]);
    } catch (e) {
      setWishlist([]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await updateProfile(profileData);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await addressAPI.deleteAddress(id);
      setAddresses(prev => prev.filter(addr => addr.id !== id));
      toast.success('Address deleted');
    } catch (e) {
      toast.error('Failed to delete address');
    }
  };

  const handleEditAddress = (addr: UserAddress) => {
    setEditingAddressId(addr.id);
    setEditingAddress(addr);
  };

  const handleEditAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingAddress({ ...editingAddress, [e.target.name]: e.target.value });
  };

  const handleSaveAddress = async () => {
    if (!editingAddressId) return;
    try {
      const updated = await addressAPI.updateAddress(editingAddressId, editingAddress);
      setAddresses(prev => prev.map(addr => addr.id === editingAddressId ? updated : addr));
      setEditingAddressId(null);
      toast.success('Address updated');
    } catch (e) {
      toast.error('Failed to update address');
    }
  };

  const handleDownloadInvoice = async (orderId: number) => {
    try {
      const response = await ordersAPI.downloadInvoice(orderId);
      const blob = new Blob([response.data as Blob], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Try to get filename from content-disposition header
      const disposition = response.headers['content-disposition'];
      let filename = `invoice-${orderId}.pdf`;
      if (disposition && disposition.indexOf('filename=') !== -1) {
        filename = disposition.split('filename=')[1].replace(/['"]/g, '');
      }
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      toast.error('Failed to download invoice');
    }
  };

  const renderProfileContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Personal Information</h2>
              <Button
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                variant={isEditing ? 'default' : 'outline'}
                disabled={loading}
              >
                <Edit className="h-4 w-4 mr-2" />
                {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Edit Profile'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  disabled={!isEditing || loading}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={profileData.email}
                  onChange={handleInputChange}
                  disabled={!isEditing || loading}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={profileData.phone}
                  onChange={handleInputChange}
                  disabled={!isEditing || loading}
                  className="mt-1"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  value={profileData.address}
                  onChange={handleInputChange}
                  disabled={!isEditing || loading}
                  className="mt-1"
                />
              </div>
            </div>

            {addresses.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4">Saved Addresses</h3>
                <div className="space-y-4">
                  {addresses.map(addr => (
                    <div key={addr.id} className="border rounded-lg p-4">
                      {editingAddressId === addr.id ? (
                        <div className="space-y-2">
                          <input name="addressLine" value={editingAddress.addressLine || ''} onChange={handleEditAddressChange} className="border rounded p-1 w-full" />
                          <input name="city" value={editingAddress.city || ''} onChange={handleEditAddressChange} className="border rounded p-1 w-full" />
                          <input name="state" value={editingAddress.state || ''} onChange={handleEditAddressChange} className="border rounded p-1 w-full" />
                          <input name="pincode" value={editingAddress.pincode || ''} onChange={handleEditAddressChange} className="border rounded p-1 w-full" />
                          <input name="phone" value={editingAddress.phone || ''} onChange={handleEditAddressChange} className="border rounded p-1 w-full" />
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" onClick={handleSaveAddress}>Save</Button>
                            <Button size="sm" variant="outline" onClick={() => setEditingAddressId(null)}>Cancel</Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="font-medium">{addr.addressLine}</div>
                          <div className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</div>
                          <div className="text-sm text-gray-600">Phone: {addr.phone}</div>
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" variant="outline" onClick={() => handleEditAddress(addr)}>Edit</Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDeleteAddress(addr.id)}>Delete</Button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'orders':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold mb-6">Order History</h2>
            {!Array.isArray(orders) ? null : orders.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No orders found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">Order #{order.id}</h3>
                        <p className="text-sm text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString()} • {order.orderItems?.length || 0} items
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          ₹{order.totalAmount ? Number(order.totalAmount).toFixed(2) : '0.00'}
                        </p>
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          order.status === 'delivered' 
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'shipped'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadInvoice(order.id)}
                      >
                        Download Invoice
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'wishlist':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold mb-6">Wishlist</h2>
            {wishlist.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No items in wishlist</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wishlist.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 flex items-center gap-4">
                    <img src={item.image || item.product?.images?.[0]?.imagePath || '/placeholder.jpg'} alt={item.name || item.product?.productName} className="w-20 h-20 object-cover rounded" />
                    <div>
                      <div className="font-medium">{item.name || item.product?.productName}</div>
                      <div className="text-sm text-gray-600">₹{item.price || item.product?.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'settings':
        return (
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-semibold mb-6">Account Settings</h2>
            <div className="space-y-6">
              <div className="border-b pb-4">
                <h3 className="font-medium mb-2">Change Password</h3>
                <Button variant="outline">Update Password</Button>
              </div>
              <div className="border-b pb-4">
                <h3 className="font-medium mb-2">Email Preferences</h3>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span className="text-sm">Marketing emails</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" defaultChecked />
                    <span className="text-sm">Order updates</span>
                  </label>
                </div>
              </div>
              <div>
                <h3 className="font-medium mb-2 text-red-600">Danger Zone</h3>
                <Button variant="destructive">Delete Account</Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">Please log in to view your profile</p>
            <Button onClick={() => navigate('/login')}>Login</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <User className="h-10 w-10 text-pink-600" />
                </div>
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <p className="text-gray-600">{user.email}</p>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center px-3 py-2 rounded-md text-left ${
                    activeTab === 'profile' ? 'bg-pink-50 text-pink-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <User className="h-5 w-5 mr-3" />
                  Profile
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center px-3 py-2 rounded-md text-left ${
                    activeTab === 'orders' ? 'bg-pink-50 text-pink-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Package className="h-5 w-5 mr-3" />
                  Orders
                </button>
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full flex items-center px-3 py-2 rounded-md text-left ${
                    activeTab === 'wishlist' ? 'bg-pink-50 text-pink-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Heart className="h-5 w-5 mr-3" />
                  Wishlist
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center px-3 py-2 rounded-md text-left ${
                    activeTab === 'settings' ? 'bg-pink-50 text-pink-600' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Settings className="h-5 w-5 mr-3" />
                  Settings
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center px-3 py-2 rounded-md text-left text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {renderProfileContent()}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Profile;
