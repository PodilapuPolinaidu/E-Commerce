import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { getImageUrl } from '../api';

const Cart = () => {
  const { state, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();

  const handleUpdateQuantity = async (id: string, size: string, color: string, quantity: number, itemId?: number) => {
    if (quantity <= 0 && itemId !== undefined) {
      await handleRemoveItem(itemId);
      return;
    }
    try {
      await updateQuantity(id, size, color, quantity);
      toast.success('Cart updated');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update cart');
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      await removeFromCart(itemId);
      toast.success('Item removed from cart');
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove item from cart');
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.success('Cart cleared');
    } catch (error: any) {
      toast.error(error.message || 'Failed to clear cart');
    }
  };

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="max-w-md mx-auto">
            <img 
              src="/images/nodata.jpg" 
              alt="Empty cart" 
              className="w-full max-w-xs mx-auto mb-6 rounded-lg shadow-lg"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Your cart is empty</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-8">Start shopping to add items to your cart</p>
            <Link to="/products">
              <Button className="bg-pink-600 hover:bg-pink-700">Start Shopping</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const shipping = state.total > 75 ? 0 : 9.99;
  const tax = state.total * 0.08;
  const total = state.total + shipping + tax;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Shopping Cart</h1>
          {state.items.length > 0 && (
            <Button 
              variant="outline" 
              onClick={handleClearCart}
              disabled={state.loading}
              className="text-red-600 hover:text-red-700"
            >
              Clear Cart
            </Button>
          )}
        </div>

        {/* Error Message */}
        {state.error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{state.error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {state.items.map((item) => {
              console.log('Cart image:', item.image, getImageUrl(item.image));
              return (
                <div
                  key={`${item.id}-${item.size}-${item.color}`}
                  className="bg-white dark:bg-gray-900 border rounded-lg p-6"
                >
                  <div className="flex items-center space-x-4">
                    <img
                      src={getImageUrl(item.product?.images?.[0]?.imagePath)}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">{item.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Size: {item.size} | Color: {item.color}
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                        ₹{item.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.size, item.color, item.quantity - 1, item.itemId)}
                        className="p-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                        disabled={state.loading}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-lg font-medium w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.size, item.color, item.quantity + 1, item.itemId)}
                        className="p-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                        disabled={state.loading}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(item.itemId)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                      disabled={state.loading}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 h-fit">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">
                  Subtotal ({state.itemCount} items)
                </span>
                <span className="font-medium">₹{state.total.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Tax</span>
                <span className="font-medium">₹{tax.toFixed(2)}</span>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-semibold">₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <Link to="/checkout" className="block">
              <Button className="w-full" disabled={state.loading}>
                {state.loading ? 'Processing...' : 'Proceed to Checkout'}
              </Button>
            </Link>
            <Link to="/products" className="block mt-3">
              <Button variant="outline" className="w-full" disabled={state.loading}>
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;
