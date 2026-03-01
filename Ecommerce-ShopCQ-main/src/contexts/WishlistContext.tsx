// src/contexts/WishlistContext.tsx
import React, { createContext, useContext, useReducer, ReactNode, useEffect, useCallback } from 'react';
import { wishlistAPI } from '../api';

export interface WishlistItem {
  id: string;
  productId?: string; // Add productId field
  name: string;
  price: number;
  image: string;
  rating: number;
  originalPrice?: number;
  isNew?: boolean;
  isOnSale?: boolean;
}

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
  error: string | null;
}

type WishlistAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOAD_WISHLIST'; payload: WishlistState }
  | { type: 'ADD_ITEM'; payload: WishlistItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'CLEAR_WISHLIST' };

const initialState: WishlistState = {
  items: [],
  loading: false,
  error: null,
};

const WishlistContext = createContext<{
  state: WishlistState;
  dispatch: React.Dispatch<WishlistAction>;
  addToWishlist: (item: WishlistItem | { productId: number | string }) => Promise<void>;
  removeFromWishlist: (id: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  loadWishlist: () => Promise<void>;
} | undefined>(undefined);

const wishlistReducer = (state: WishlistState, action: WishlistAction): WishlistState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'LOAD_WISHLIST':
      return action.payload;
    case 'ADD_ITEM':
      if (state.items.some(item => item.id === action.payload.id)) {
        return state;
      }
      return { ...state, items: [...state.items, action.payload], error: null };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
        error: null,
      };
    case 'CLEAR_WISHLIST':
      return { ...state, items: [], error: null };
    default:
      return state;
  }
};

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);

  const loadWishlist = useCallback(async () => {
    // Check if user is authenticated before loading wishlist
    const token = localStorage.getItem('authToken');
    if (!token) {
      dispatch({ type: 'CLEAR_WISHLIST' });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const apiWishlist = await wishlistAPI.getWishlist();
      console.log('🔍 Loaded wishlist from API:', apiWishlist);
      
      // Map API response to WishlistItem shape
      const mappedWishlist = Array.isArray(apiWishlist)
        ? apiWishlist.map((entry: any) => {
            const product = entry.product || {};
            return {
              id: String(entry.id), // Use the wishlist item ID, not product ID
              productId: String(product.id || entry.productId), // Store product ID separately
              name: product.productName || product.name || 'Product',
              price: product.discountPrice && product.discountPrice !== '0.00'
                ? parseFloat(product.discountPrice)
                : parseFloat(product.price || '0'),
              originalPrice: product.price ? parseFloat(product.price) : undefined,
              image: product.images && product.images.length > 0
                ? `/${product.images[0].imagePath}`
                : '/placeholder.jpg',
              rating: 4.5, // Default or from product if available
              isNew: false,
              isOnSale: product.discountPrice && product.discountPrice !== '0.00',
            };
          })
        : [];
      
      console.log('🔍 Mapped wishlist items:', mappedWishlist);
      
      dispatch({
        type: 'LOAD_WISHLIST',
        payload: {
          items: mappedWishlist,
          loading: false,
          error: null,
        },
      });
    } catch (error: any) {
      console.error('❌ Error loading wishlist:', error);
      
      // If unauthorized, clear wishlist
      if (error.response?.status === 401) {
        dispatch({ type: 'CLEAR_WISHLIST' });
        return;
      }
      
      // For other errors, just clear the wishlist and show error
      dispatch({ type: 'CLEAR_WISHLIST' });
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load wishlist' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  useEffect(() => {
    // Clear any existing localStorage wishlist data to ensure we use backend only
    localStorage.removeItem('wishlistState');
    
    loadWishlist();
    
    // Listen for authentication state changes
    const handleAuthChange = (event: CustomEvent) => {
      if (event.detail.isAuthenticated) {
        loadWishlist(); // Reload wishlist when user logs in
      } else {
        dispatch({ type: 'CLEAR_WISHLIST' }); // Clear wishlist when user logs out
      }
    };

    window.addEventListener('authStateChanged', handleAuthChange as EventListener);
    
    return () => {
      window.removeEventListener('authStateChanged', handleAuthChange as EventListener);
    };
  }, [loadWishlist]);

  const addToWishlist = async (item: WishlistItem | { productId: number | string }) => {
    console.log('➕ Adding to wishlist:', item);
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      if ('productId' in item && item.productId) {
        await wishlistAPI.addToWishlist(item);
      } else if ('productId' in item) {
        throw new Error('Product ID is required to add item to wishlist');
      } else {
        // Use the productId from the WishlistItem, not the wishlist item ID
        const productId = item.productId || item.id;
        if (!productId) {
          throw new Error('Product ID is required to add item to wishlist');
        }
        await wishlistAPI.addToWishlist({ productId });
      }
      console.log('✅ Successfully added to wishlist via API');
      // Reload wishlist to get the updated data from backend
      await loadWishlist();
    } catch (error: any) {
      console.error('❌ Error adding to wishlist:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const removeFromWishlist = async (id: string) => {
    console.log('🗑️ Removing wishlist item with ID:', id);
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      // Use the wishlist item ID method
      await wishlistAPI.removeFromWishlist(id);
      console.log('✅ Successfully removed wishlist item by ID from API');
      // Reload wishlist to get the updated data from backend
      await loadWishlist();
    } catch (error: any) {
      console.error('❌ Error removing from wishlist:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearWishlist = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      await wishlistAPI.clearWishlist();
      dispatch({ type: 'CLEAR_WISHLIST' });
    } catch (error: any) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      dispatch({ type: 'CLEAR_WISHLIST' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  return (
    <WishlistContext.Provider value={{ state, dispatch, addToWishlist, removeFromWishlist, clearWishlist, loadWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
}

export { useWishlist };
