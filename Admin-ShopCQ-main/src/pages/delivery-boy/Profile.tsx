import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TextField, SelectField } from '@/components/ui/FormField';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Truck, 
  Settings, 
  Save,
  Edit,
  X,
  Shield,
  Bell,
  Wifi,
  WifiOff
} from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '@/lib/api';

interface DeliveryBoyProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  currentStatus: 'available' | 'assigned' | 'inactive';
  location: string;
  address: string;
  vehicleNumber: string;
  vehicleType: 'bike' | 'scooter' | 'car';
  licenseNumber: string;
  emergencyContact: string;
  emergencyContactName: string;
  preferences: {
    notifications: boolean;
    locationSharing: boolean;
    autoAcceptDeliveries: boolean;
  };
}

export const Profile = () => {
  const [profile, setProfile] = useState<DeliveryBoyProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [locationForm, setLocationForm] = useState<{ latitude: string; longitude: string }>({ latitude: '', longitude: '' });
  const [locationLoading, setLocationLoading] = useState(false);

  // Mock profile data
  useEffect(() => {
    const mockProfile: DeliveryBoyProfile = {
      id: '1',
      name: 'Rahul Kumar',
      email: 'rahul@delivery.com',
      phoneNumber: '8790860352',
      currentStatus: 'available',
      location: 'Hyderabad, Telangana',
      address: '123 Delivery Street, Madhapur, Hyderabad - 500081',
      vehicleNumber: 'TS-12-AB-1234',
      vehicleType: 'bike',
      licenseNumber: 'DL-1234567890',
      emergencyContact: '+91 98765 43210',
      emergencyContactName: 'Priya Kumar (Wife)',
      preferences: {
        notifications: true,
        locationSharing: true,
        autoAcceptDeliveries: false
      }
    };
    setProfile(mockProfile);
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline);
    toast.success(`You are now ${!isOnline ? 'online' : 'offline'}`);
  };

  const togglePreference = (key: keyof DeliveryBoyProfile['preferences']) => {
    if (profile) {
      setProfile({
        ...profile,
        preferences: {
          ...profile.preferences,
          [key]: !profile.preferences[key]
        }
      });
    }
  };

  const handleUpdateLocation = async () => {
    if (!profile) return;
    setLocationLoading(true);
    try {
      await apiService.updateDeliveryBoyLocation(profile.id, {
        latitude: parseFloat(locationForm.latitude),
        longitude: parseFloat(locationForm.longitude),
      });
      toast.success('Location updated successfully');
      setProfile({ ...profile, location: `${locationForm.latitude}, ${locationForm.longitude}` });
      setLocationForm({ latitude: '', longitude: '' });
    } catch (error) {
      toast.error('Failed to update location');
    } finally {
      setLocationLoading(false);
    }
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600">Manage your personal information and preferences</p>
        </div>
        <div className="flex space-x-2">
          {isEditing ? (
            <>
                          <Button onClick={handleSave} disabled={loading} className="bg-pink-600 hover:bg-pink-700">
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
                          <Button variant="outline" onClick={() => setIsEditing(false)} className="text-gray-700 border-gray-300 hover:bg-gray-50">
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)} className="bg-pink-600 hover:bg-pink-700">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Personal Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Full Name"
                  value={profile.name}
                  onChange={(value) => setProfile({ ...profile, name: value })}
                  disabled={!isEditing}
                />
                <TextField
                  label="Email"
                  value={profile.email}
                  onChange={(value) => setProfile({ ...profile, email: value })}
                  disabled={!isEditing}
                />
                <TextField
                  label="Phone Number"
                  value={profile.phoneNumber}
                  onChange={(value) => setProfile({ ...profile, phoneNumber: value })}
                  disabled={!isEditing}
                />
                <SelectField
                  label="Status"
                  value={profile.currentStatus}
                  onValueChange={(value) => setProfile({ ...profile, currentStatus: value as any })}
                  options={[
                    { value: 'available', label: 'Available' },
                    { value: 'assigned', label: 'Assigned' },
                    { value: 'inactive', label: 'Inactive' }
                  ]}
                  disabled={!isEditing}
                />
              </div>
              <TextField
                label="Address"
                value={profile.address}
                onChange={(value) => setProfile({ ...profile, address: value })}
                disabled={!isEditing}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Truck className="h-5 w-5" />
                <span>Vehicle Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Vehicle Number"
                  value={profile.vehicleNumber}
                  onChange={(value) => setProfile({ ...profile, vehicleNumber: value })}
                  disabled={!isEditing}
                />
                <SelectField
                  label="Vehicle Type"
                  value={profile.vehicleType}
                  onValueChange={(value) => setProfile({ ...profile, vehicleType: value as any })}
                  options={[
                    { value: 'bike', label: 'Bike' },
                    { value: 'scooter', label: 'Scooter' },
                    { value: 'car', label: 'Car' }
                  ]}
                  disabled={!isEditing}
                />
                <TextField
                  label="License Number"
                  value={profile.licenseNumber}
                  onChange={(value) => setProfile({ ...profile, licenseNumber: value })}
                  disabled={!isEditing}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Emergency Contact</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Emergency Contact Name"
                  value={profile.emergencyContactName}
                  onChange={(value) => setProfile({ ...profile, emergencyContactName: value })}
                  disabled={!isEditing}
                />
                <TextField
                  label="Emergency Contact Phone"
                  value={profile.emergencyContact}
                  onChange={(value) => setProfile({ ...profile, emergencyContact: value })}
                  disabled={!isEditing}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {isOnline ? <Wifi className="h-5 w-5 text-green-500" /> : <WifiOff className="h-5 w-5 text-gray-500" />}
                <span>Online Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Current Status</span>
                  <Badge variant={isOnline ? "default" : "secondary"}>
                    {isOnline ? 'Online' : 'Offline'}
                  </Badge>
                </div>
                <Button
                  variant={isOnline ? "default" : "secondary"}
                  onClick={toggleOnlineStatus}
                  className="w-full"
                >
                  {isOnline ? 'Go Offline' : 'Go Online'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Preferences</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bell className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Push Notifications</span>
                  </div>
                  <Button
                    variant={profile.preferences.notifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => togglePreference('notifications')}
                  >
                    {profile.preferences.notifications ? 'On' : 'Off'}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Location Sharing</span>
                  </div>
                  <Button
                    variant={profile.preferences.locationSharing ? "default" : "outline"}
                    size="sm"
                    onClick={() => togglePreference('locationSharing')}
                  >
                    {profile.preferences.locationSharing ? 'On' : 'Off'}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Truck className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Auto Accept</span>
                  </div>
                  <Button
                    variant={profile.preferences.autoAcceptDeliveries ? "default" : "outline"}
                    size="sm"
                    onClick={() => togglePreference('autoAcceptDeliveries')}
                  >
                    {profile.preferences.autoAcceptDeliveries ? 'On' : 'Off'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Deliveries</span>
                <span className="font-semibold">156</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">This Month</span>
                <span className="font-semibold">23</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Rating</span>
                <span className="font-semibold">4.8 ⭐</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Earnings</span>
                <span className="font-semibold">₹12,450</span>
              </div>
            </CardContent>
          </Card>

          {/* Current Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>Current Location</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="text-gray-700">{profile.location || 'Not set'}</span>
              </div>
              {isEditing && (
                <div className="space-y-2">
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
                  <Button
                    type="button"
                    className="bg-pink-600 hover:bg-pink-700"
                    onClick={handleUpdateLocation}
                    disabled={locationLoading}
                  >
                    {locationLoading ? 'Updating...' : 'Set Location'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile; 