import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Lock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { checkoutAPI, CheckoutRequest, addressAPI, UserAddress } from '../api';
import { toast } from 'sonner';
import { SiPaytm, SiGooglepay, SiPhonepe, SiVisa, SiMastercard } from "react-icons/si";
import { FaWallet, FaUniversity, FaMoneyBillWave, FaCreditCard } from "react-icons/fa";

const Checkout = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [addressLoading, setAddressLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: ''
  });
  const [addressForm, setAddressForm] = useState({
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    phone: user?.phone || '',
  });
  const [paymentType, setPaymentType] = useState<'cod' | 'online'>('cod');
  const [onlineMethod, setOnlineMethod] = useState('');

  console.log('user:', user);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || ''
    }));
  }, [user]);

  useEffect(() => {
    const fetchAddresses = async () => {
      if (!user) return;
      setAddressLoading(true);
      try {
        const res = await addressAPI.getAddresses();
        setAddresses(res);
        if (res.length > 0) setSelectedAddressId(res[0].id);
      } catch (e) {
        setAddresses([]);
      } finally {
        setAddressLoading(false);
      }
    };
    fetchAddresses();
  }, [user]);

  useEffect(() => {
    setAddressForm((prev) => ({ ...prev, phone: user?.phone || '' }));
  }, [user]);

  useEffect(() => {
    if (selectedAddressId && addresses.length > 0) {
      const selected = addresses.find(addr => addr.id === selectedAddressId);
      if (selected) {
        setAddressForm({
          addressLine: selected.addressLine,
          city: selected.city,
          state: selected.state,
          pincode: selected.pincode,
          phone: selected.phone,
        });
      }
    }
  }, [selectedAddressId, addresses]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddressFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddressForm({ ...addressForm, [e.target.name]: e.target.value });
  };

  const handleCreateAddress = async () => {
    try {
      setAddressLoading(true);
      const newAddr = await addressAPI.createAddress(addressForm);
      setAddresses((prev) => [...prev, newAddr]);
      setSelectedAddressId(newAddr.id);
      toast.success('Address added!');
    } catch (err: any) {
      toast.error('Failed to add address');
    } finally {
      setAddressLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please log in to complete your order');
      navigate('/login');
      return;
    }

    if (state.items.length === 0) {
      toast.error('Your cart is empty');
      navigate('/cart');
      return;
    }

    let shippingAddress;
    if (addresses.length > 0 && selectedAddressId) {
      const addr = addresses.find(a => a.id === selectedAddressId);
      if (!addr) {
        toast.error('Please select a valid address');
        return;
      }
      shippingAddress = {
        firstName: formData.name.split(' ')[0] || formData.name,
        lastName: formData.name.split(' ').slice(1).join(' ') || '',
        email: formData.email,
        phone: addr.phone,
        address: addr.addressLine,
        city: addr.city,
        state: addr.state,
        zipCode: addr.pincode,
        country: 'India',
      };
    } else {
      // fallback to form
      shippingAddress = {
        firstName: formData.name.split(' ')[0] || formData.name,
        lastName: formData.name.split(' ').slice(1).join(' ') || '',
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country,
      };
    }

    try {
      setLoading(true);

      const orderData = {
        addressId: selectedAddressId!,
        items: state.items.map(item => ({
          productId: parseInt(item.id),
          quantity: item.quantity,
          size: item.size,
          color: item.color
        })),
        couponId: 0,
        paymentMethod: paymentType === 'cod' ? 'cod' : onlineMethod,
        paymentProvider: paymentType === 'online' ? onlineMethod : '',
        notes: '',
        paymentStatus: 'PENDING'
      };

      const order = await checkoutAPI.createOrder(orderData);
      
      // Clear cart after successful order
      dispatch({ type: 'CLEAR_CART' });
      
      toast.success('Order placed successfully!');
      navigate(`/profile?tab=orders`);
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const shipping = state.total > 75 ? 0 : 9.99;
  const tax = state.total * 0.08;
  const total = state.total + shipping + tax;

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
            <p className="text-gray-600 mb-6">Add some items to your cart before checkout</p>
            <Link to="/products">
              <Button>Continue Shopping</Button>
            </Link>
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
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Checkout Form */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Contact Information */}
                <div>
                  <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
                  {addressLoading ? (
                    <div>Loading addresses...</div>
                  ) : addresses.length > 0 ? (
                    <div className="mb-4">
                      <Label htmlFor="addressSelect">Select Address</Label>
                      <select
                        id="addressSelect"
                        className="w-full border rounded p-2 mb-2"
                        value={selectedAddressId ?? ''}
                        onChange={e => setSelectedAddressId(Number(e.target.value))}
                        disabled={loading}
                      >
                        {addresses.map(addr => (
                          <option key={addr.id} value={addr.id}>
                            {addr.addressLine}, {addr.city}, {addr.state}, {addr.pincode} ({addr.phone})
                          </option>
                        ))}
                      </select>
                      <div className="text-xs text-gray-500 mb-2">Or add a new address below:</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                        <Input name="addressLine" placeholder="Address Line" value={addressForm.addressLine} onChange={handleAddressFormChange} required />
                        <Input name="city" placeholder="City" value={addressForm.city} onChange={handleAddressFormChange} required />
                        <Input name="state" placeholder="State" value={addressForm.state} onChange={handleAddressFormChange} required />
                        <Input name="pincode" placeholder="Pincode" value={addressForm.pincode} onChange={handleAddressFormChange} required />
                        <Input name="phone" placeholder="Phone" value={addressForm.phone} onChange={handleAddressFormChange} required />
                        <Button type="button" onClick={handleCreateAddress}>Add Address</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                      <Input name="addressLine" placeholder="Address Line" value={addressForm.addressLine} onChange={handleAddressFormChange} required />
                      <Input name="city" placeholder="City" value={addressForm.city} onChange={handleAddressFormChange} required />
                      <Input name="state" placeholder="State" value={addressForm.state} onChange={handleAddressFormChange} required />
                      <Input name="pincode" placeholder="Pincode" value={addressForm.pincode} onChange={handleAddressFormChange} required />
                      <Input name="phone" placeholder="Phone" value={addressForm.phone} onChange={handleAddressFormChange} required />
                      <Button type="button" onClick={handleCreateAddress}>Add Address</Button>
                    </div>
                  )}
                </div>

                {/* Payment Information */}
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center">Payment Options</h2>
                  <div className="flex flex-col gap-4">
                    {/* Cash on Delivery */}
                    <label className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer ${paymentType === 'cod' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                      <input
                        type="radio"
                        name="paymentType"
                        value="cod"
                        checked={paymentType === 'cod'}
                        onChange={() => setPaymentType('cod')}
                        className="accent-blue-500"
                      />
                      <FaMoneyBillWave className="text-green-500 text-2xl" />
                      <span className="font-medium">Cash on Delivery</span>
                    </label>
                    {/* Pay Online */}
                    <label className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer ${paymentType === 'online' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                      <input
                        type="radio"
                        name="paymentType"
                        value="online"
                        checked={paymentType === 'online'}
                        onChange={() => setPaymentType('online')}
                        className="accent-blue-500"
                      />
                      <span className="font-medium">Pay Online</span>
                    </label>
                    {/* Online Payment Methods */}
                    {paymentType === 'online' && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                        <button type="button" onClick={() => setOnlineMethod('paytm')} className={`flex flex-col items-center p-3 border rounded-lg ${onlineMethod === 'paytm' ? 'border-blue-500 bg-blue-100' : 'border-gray-200'}`}>
                          <SiPaytm className="text-3xl text-blue-600" />
                          <span className="mt-1 text-sm">Paytm</span>
                        </button>
                        <button type="button" onClick={() => setOnlineMethod('gpay')} className={`flex flex-col items-center p-3 border rounded-lg ${onlineMethod === 'gpay' ? 'border-blue-500 bg-blue-100' : 'border-gray-200'}`}>
                          <SiGooglepay className="text-3xl text-blue-500" />
                          <span className="mt-1 text-sm">GPay</span>
                        </button>
                        <button type="button" onClick={() => setOnlineMethod('phonepe')} className={`flex flex-col items-center p-3 border rounded-lg ${onlineMethod === 'phonepe' ? 'border-blue-500 bg-blue-100' : 'border-gray-200'}`}>
                          <SiPhonepe className="text-3xl text-purple-600" />
                          <span className="mt-1 text-sm">PhonePe</span>
                        </button>
                        <button type="button" onClick={() => setOnlineMethod('wallet')} className={`flex flex-col items-center p-3 border rounded-lg ${onlineMethod === 'wallet' ? 'border-blue-500 bg-blue-100' : 'border-gray-200'}`}>
                          <FaWallet className="text-3xl text-yellow-500" />
                          <span className="mt-1 text-sm">Wallet</span>
                        </button>
                        <button type="button" onClick={() => setOnlineMethod('card')} className={`flex flex-col items-center p-3 border rounded-lg ${onlineMethod === 'card' ? 'border-blue-500 bg-blue-100' : 'border-gray-200'}`}>
                          <div className="flex gap-1">
                            <SiVisa className="text-2xl text-blue-700" />
                            <SiMastercard className="text-2xl text-red-600" />
                            <FaCreditCard className="text-2xl text-green-600" />
                          </div>
                          <span className="mt-1 text-sm">Debit/Credit Card</span>
                        </button>
                        <button type="button" onClick={() => setOnlineMethod('netbanking')} className={`flex flex-col items-center p-3 border rounded-lg ${onlineMethod === 'netbanking' ? 'border-blue-500 bg-blue-100' : 'border-gray-200'}`}>
                          <FaUniversity className="text-3xl text-gray-700" />
                          <span className="mt-1 text-sm">Net Banking</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  <Lock className="h-4 w-4 mr-2" />
                  {loading ? 'Processing...' : `Place Order - ₹${total.toFixed(2)}`}
                </Button>
              </form>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg p-6 shadow-sm h-fit">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                {state.items.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex items-center space-x-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-gray-500">
                        {item.size} | {item.color} | Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{state.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Checkout;
