import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, User } from '../api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { useAuth };

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (token) {
          try {
            const userData = await authAPI.getCurrentUser();
            setUser(userData);
          } catch (error) {
            console.error('Failed to get current user:', error);
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { user: userData } = await authAPI.login({ email, password });
      setUser(userData);
      
      // Dispatch custom event to notify other contexts
      window.dispatchEvent(new CustomEvent('authStateChanged', { detail: { isAuthenticated: true } }));
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: any) => {
    try {
      const { user: userData } = await authAPI.register(data);
      setUser(userData);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    try {
      authAPI.logout();
      setUser(null);
      // Clear any stored auth data
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // Clear cart and wishlist from localStorage
      localStorage.removeItem('cartState');
      localStorage.removeItem('wishlistState');
      
      // Dispatch custom event to notify other contexts
      window.dispatchEvent(new CustomEvent('authStateChanged', { detail: { isAuthenticated: false } }));
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const updatedUser = await authAPI.updateProfile(data);
      setUser(updatedUser);
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}; 