import React, { createContext, useContext, useReducer, ReactNode, useEffect, useCallback } from 'react';
import { cartAPI, CartResponse, CartItem as APICartItem, Product } from '../api';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
  productId?: number; // For API integration
  itemId?: number; // For API integration
  product?: Product; // For direct backend mapping
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  loading: boolean;
  error: string | null;
}

type CartAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOAD_CART'; payload: CartState }
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { itemId: number } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; size: string; color: string; quantity: number } }
  | { type: 'CLEAR_CART' };

const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  addToCart: (item: CartItem) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  updateQuantity: (id: string, size: string, color: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: () => Promise<void>;
} | null>(null);

const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
  loading: false,
  error: null,
};

const calculateTotals = (items: CartItem[]) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { total, itemCount };
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'LOAD_CART':
      return action.payload;

    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        item =>
          item.id === action.payload.id &&
          item.size === action.payload.size &&
          item.color === action.payload.color
      );

      const updatedItems = [...state.items];

      if (existingIndex !== -1) {
        updatedItems[existingIndex].quantity += action.payload.quantity;
      } else {
        updatedItems.push(action.payload);
      }

      const { total, itemCount } = calculateTotals(updatedItems);
      return { ...state, items: updatedItems, total, itemCount, error: null };
    }

    case 'REMOVE_ITEM': {
      const filtered = state.items.filter(item => item.itemId !== action.payload.itemId);
      const { total, itemCount } = calculateTotals(filtered);
      return { ...state, items: filtered, total, itemCount, error: null };
    }

    case 'UPDATE_QUANTITY': {
      const updated = state.items.map(item =>
        item.id === action.payload.id &&
        item.size === action.payload.size &&
        item.color === action.payload.color
          ? { ...item, quantity: action.payload.quantity }
          : item
      );

      const { total, itemCount } = calculateTotals(updated);
      return { ...state, items: updated, total, itemCount, error: null };
    }

    case 'CLEAR_CART':
      return { ...state, items: [], total: 0, itemCount: 0, error: null };

    default:
      return state;
  }
};

// Helper function to convert API cart response to local cart items
const convertAPICartToLocalCart = (apiCart: CartResponse): CartItem[] => {
  return apiCart.items.map(item => ({
    id: item.product.id.toString(),
    name: item.product.productName,
    price: parseFloat(item.product.discountPrice || item.product.price),
    image: item.product.images?.[0]?.imagePath || '/placeholder.jpg',
    size: item.size || 'M',
    color: item.color || 'Default',
    quantity: item.quantity,
    productId: item.productId,
    itemId: item.id,
    product: item.product,
  }));
};

// Helper function to convert local cart item to API cart item
const convertLocalCartToAPICart = (item: CartItem): APICartItem => {
  return {
    productId: item.productId || parseInt(item.id),
    quantity: item.quantity,
    size: item.size,
    color: item.color,
  };
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const loadCart = useCallback(async () => {
    // Check if user is authenticated before loading cart
    const token = localStorage.getItem('authToken');
    if (!token) {
      dispatch({ type: 'CLEAR_CART' });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const apiCart = await cartAPI.getCart();
      const cartItems = convertAPICartToLocalCart(apiCart);
      const { total, itemCount } = calculateTotals(cartItems);
      dispatch({
        type: 'LOAD_CART',
        payload: {
          items: cartItems,
          total,
          itemCount,
          loading: false,
          error: null,
        },
      });
    } catch (error: any) {
      const errorMsg = error && typeof error === 'object' && 'message' in error ? error.message : String(error);
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      // If unauthorized, clear cart
      if (error.response?.status === 401) {
        dispatch({ type: 'CLEAR_CART' });
      }
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Load cart from API on mount
  useEffect(() => {
    loadCart();
    
    // Listen for authentication state changes
    const handleAuthChange = (event: CustomEvent) => {
      if (event.detail.isAuthenticated) {
        loadCart(); // Reload cart when user logs in
      } else {
        dispatch({ type: 'CLEAR_CART' }); // Clear cart when user logs out
      }
    };

    window.addEventListener('authStateChanged', handleAuthChange as EventListener);
    
    return () => {
      window.removeEventListener('authStateChanged', handleAuthChange as EventListener);
    };
  }, [loadCart]);

  const addToCart = async (item: CartItem) => {
    // Optimistically add item to cart
    dispatch({ type: 'ADD_ITEM', payload: item });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const apiItem = convertLocalCartToAPICart(item);
      await cartAPI.addToCart(apiItem);
      await loadCart(); // Sync with backend
    } catch (error: any) {
      await loadCart(); // Revert to backend state if error
      const errorMsg = error && typeof error === 'object' && 'message' in error ? error.message : String(error);
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
    }
  };

  const removeFromCart = async (itemId: number) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      await cartAPI.removeFromCart(itemId);
      await loadCart();
    } catch (error: any) {
      const errorMsg = error && typeof error === 'object' && 'message' in error ? error.message : String(error);
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateQuantity = async (id: string, size: string, color: string, quantity: number) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      const item = state.items.find(
        item => item.id === id && item.size === size && item.color === color
      );
      if (item?.itemId) {
        await cartAPI.updateCartItem(item.itemId, quantity);
        await loadCart();
      }
    } catch (error: any) {
      const errorMsg = error && typeof error === 'object' && 'message' in error ? error.message : String(error);
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const clearCart = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    try {
      await cartAPI.clearCart();
      await loadCart();
    } catch (error: any) {
      const errorMsg = error && typeof error === 'object' && 'message' in error ? error.message : String(error);
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  return (
    <CartContext.Provider value={{ 
      state, 
      dispatch, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart, 
      loadCart 
    }}>
      {children}
    </CartContext.Provider>
  );
};

function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export { useCart };
