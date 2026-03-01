# Delivery Boys API Integration Guide

This guide explains how to use the Delivery Boys APIs in your frontend React application.

## Overview

The Delivery Boys system provides APIs for managing delivery personnel, including:
- Admin management of delivery boys (CRUD operations)
- Delivery boy authentication and login
- Availability and location tracking
- Delivery assignment management

## API Endpoints

### Admin Endpoints (Protected - Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/delivery-boys` | List all delivery boys |
| `GET` | `/delivery-boys/:id` | Get delivery boy by ID |
| `POST` | `/delivery-boys` | Create new delivery boy |
| `PATCH` | `/delivery-boys/:id` | Update delivery boy |
| `DELETE` | `/delivery-boys/:id` | Delete delivery boy |
| `GET` | `/delivery-boys/available` | Get available delivery boys |

### Delivery Boy Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/delivery-boys/login` | Delivery boy login |
| `PATCH` | `/delivery-boys/:id/availability` | Update availability status |
| `PATCH` | `/delivery-boys/:id/location` | Update current location |

## Frontend Integration

### 1. API Service Functions

All API functions are available in `src/lib/api.ts`:

```typescript
// Admin functions
apiService.getDeliveryBoys(params)
apiService.getDeliveryBoy(id)
apiService.createDeliveryBoy(data)
apiService.updateDeliveryBoy(id, data)
apiService.deleteDeliveryBoy(id)
apiService.getAvailableDeliveryBoys()

// Delivery boy functions
apiService.deliveryBoyLogin(credentials)
apiService.updateDeliveryBoyAvailability(id, isAvailable)
apiService.updateDeliveryBoyLocation(id, location)
```

### 2. TypeScript Interfaces

```typescript
interface DeliveryBoy {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  vehicleNumber?: string;
  vehicleType?: 'bike' | 'scooter' | 'car';
  licenseNumber?: string;
  status: 'active' | 'inactive' | 'busy';
  isAvailable: boolean;
  currentLocation?: {
    latitude: number;
    longitude: number;
  };
  rating?: number;
  totalDeliveries?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface CreateDeliveryBoyData {
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  vehicleNumber?: string;
  vehicleType?: 'bike' | 'scooter' | 'car';
  licenseNumber?: string;
}

interface UpdateDeliveryBoyData {
  name?: string;
  phone?: string;
  address?: string;
  vehicleNumber?: string;
  vehicleType?: 'bike' | 'scooter' | 'car';
  licenseNumber?: string;
  status?: 'active' | 'inactive' | 'busy';
  isAvailable?: boolean;
}
```

## Usage Examples

### 1. Admin: List All Delivery Boys

```typescript
import { apiService } from '@/lib/api';

const fetchDeliveryBoys = async () => {
  try {
    const response = await apiService.getDeliveryBoys({
      page: 1,
      limit: 10,
      status: 'active'
    });
    
    console.log('Delivery boys:', response.data);
  } catch (error) {
    console.error('Failed to fetch delivery boys:', error);
  }
};
```

### 2. Admin: Create New Delivery Boy

```typescript
const createDeliveryBoy = async () => {
  try {
    const newDeliveryBoy = await apiService.createDeliveryBoy({
      name: 'Rahul Kumar',
      email: 'rahul@delivery.com',
      phone: '+919876543210',
      password: 'securepassword123',
      address: '123 Main Street, Delhi',
      vehicleNumber: 'DL-01-AB-1234',
      vehicleType: 'bike',
      licenseNumber: 'DL123456789'
    });
    
    console.log('Created delivery boy:', newDeliveryBoy);
  } catch (error) {
    console.error('Failed to create delivery boy:', error);
  }
};
```

### 3. Delivery Boy: Login

```typescript
const loginDeliveryBoy = async () => {
  try {
    const response = await apiService.deliveryBoyLogin({
      email: 'rahul@delivery.com',
      password: 'securepassword123'
    });
    
    // Store token and user data
    localStorage.setItem('deliveryBoyToken', response.token);
    localStorage.setItem('deliveryBoyData', JSON.stringify(response.deliveryBoy));
    
    console.log('Login successful:', response.deliveryBoy);
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### 4. Update Availability Status

```typescript
const updateAvailability = async (deliveryBoyId: string, isAvailable: boolean) => {
  try {
    const updated = await apiService.updateDeliveryBoyAvailability(deliveryBoyId, isAvailable);
    console.log('Availability updated:', updated);
  } catch (error) {
    console.error('Failed to update availability:', error);
  }
};
```

### 5. Update Location

```typescript
const updateLocation = async (deliveryBoyId: string, latitude: number, longitude: number) => {
  try {
    const updated = await apiService.updateDeliveryBoyLocation(deliveryBoyId, {
      latitude,
      longitude
    });
    console.log('Location updated:', updated);
  } catch (error) {
    console.error('Failed to update location:', error);
  }
};
```

## Frontend Pages

### 1. Admin: Delivery Boys Management

**Route:** `/admin/delivery-boys`

**Features:**
- List all delivery boys with search and filtering
- Create new delivery boys
- Edit delivery boy information
- Delete delivery boys
- Toggle availability status
- View detailed information

**File:** `src/pages/admin/DeliveryBoys.tsx`

### 2. Delivery Boy: Login Page

**Route:** `/delivery-boy/login`

**Features:**
- Email and password authentication
- Error handling and validation
- Mock login support for development
- Redirect to dashboard on success

**File:** `src/pages/DeliveryBoyLogin.tsx`

### 3. Delivery Boy: Dashboard

**Route:** `/delivery-boy/dashboard`

**Features:**
- Profile information display
- Availability toggle
- Delivery assignments list
- Status updates for deliveries
- Logout functionality

**File:** `src/pages/DeliveryBoyDashboard.tsx`

## Authentication

### Admin Authentication
- Uses the same JWT token as other admin operations
- Token stored in `localStorage.getItem('authToken')`
- Automatically included in API requests via axios interceptors

### Delivery Boy Authentication
- Separate authentication system for delivery personnel
- Token stored in `localStorage.getItem('deliveryBoyToken')`
- User data stored in `localStorage.getItem('deliveryBoyData')`

## Error Handling

The API service includes comprehensive error handling:

```typescript
try {
  const response = await apiService.getDeliveryBoys();
  // Handle success
} catch (error: any) {
  if (error.response?.status === 401) {
    // Authentication error
    toast.error('Authentication required');
  } else if (error.response?.status === 404) {
    // Endpoint not found (development mode)
    toast.info('Using mock data. API endpoint not available.');
  } else {
    // Other errors
    toast.error('Failed to fetch delivery boys');
  }
}
```

## Development Mode

When the backend API is not available, the system falls back to mock data:

1. **Admin Panel:** Shows mock delivery boys data with full CRUD functionality
2. **Delivery Boy Login:** Provides mock authentication
3. **Delivery Dashboard:** Shows mock delivery assignments

This allows frontend development to continue even without a running backend.

## Navigation

The Delivery Boys management page is accessible from the admin sidebar:

- **Icon:** Truck
- **Label:** Delivery Boys
- **Badge:** Shows count of delivery boys
- **Route:** `/admin/delivery-boys`

## Best Practices

1. **Always handle errors gracefully** - Show user-friendly error messages
2. **Use TypeScript interfaces** - Ensures type safety
3. **Implement loading states** - Show loading indicators during API calls
4. **Validate form inputs** - Client-side validation before API calls
5. **Use toast notifications** - Provide feedback for user actions
6. **Implement proper authentication checks** - Protect admin routes
7. **Handle different response formats** - Backend may return different structures

## Testing

To test the delivery boys functionality:

1. **Admin Panel:**
   - Navigate to `/admin/delivery-boys`
   - Try creating, editing, and deleting delivery boys
   - Test search and filtering

2. **Delivery Boy Login:**
   - Navigate to `/delivery-boy/login`
   - Use demo credentials: `rahul@delivery.com` / `password123`
   - Test error scenarios

3. **Delivery Dashboard:**
   - After login, you'll be redirected to `/delivery-boy/dashboard`
   - Test availability toggle
   - Test delivery status updates

## Troubleshooting

### Common Issues

1. **401 Unauthorized:**
   - Check if admin token is valid
   - Ensure user is logged in as admin

2. **404 Not Found:**
   - API endpoint may not be implemented yet
   - System will use mock data

3. **Network Errors:**
   - Check if backend server is running
   - Verify API base URL configuration

4. **TypeScript Errors:**
   - Ensure all interfaces are properly imported
   - Check type definitions in `src/lib/api.ts`

### Debug Mode

Enable debug logging by checking browser console for:
- API request/response logs
- Error details
- Mock data usage notifications 