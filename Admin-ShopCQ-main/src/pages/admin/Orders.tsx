import React, { useEffect, useState } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { apiService } from '@/lib/api';

export const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getAdminOrders();
      // API returns { orders: [...] }
      setOrders(Array.isArray(response.orders) ? response.orders : []);
    } catch (err: any) {
      setError('Failed to fetch orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn">Orders</h1>
        <p className="mt-2 text-gray-600">Manage customer orders and track their status</p>
      </div>

      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Order List</h3>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage all customer orders
          </p>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading orders...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-2 w-20 text-left font-semibold text-black uppercase tracking-wider">Order ID</th>
                  <th className="px-2 py-2 w-32 text-left font-semibold text-black uppercase tracking-wider">Order #</th>
                  <th className="px-2 py-2 w-32 text-left font-semibold text-black uppercase tracking-wider">User</th>
                  <th className="px-2 py-2 w-20 text-left font-semibold text-black uppercase tracking-wider">Total</th>
                  <th className="px-2 py-2 w-28 text-left font-semibold text-black uppercase tracking-wider">Payment</th>
                  <th className="px-2 py-2 w-28 text-left font-semibold text-black uppercase tracking-wider">Status</th>
                  <th className="px-2 py-2 w-24 text-left font-semibold text-black uppercase tracking-wider">Created</th>
                  <th className="px-2 py-2 w-24 text-center font-semibold text-black uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-100 transition-all duration-200 animate-fadeIn">
                    <td className="px-2 py-2 truncate max-w-[80px] font-medium text-gray-900">{order.id}</td>
                    <td className="px-2 py-2 truncate max-w-[100px]">{order.orderNumber}</td>
                    <td className="px-2 py-2 truncate max-w-[120px]">
                      <div className="text-gray-900 font-semibold text-xs">{order.user?.name || order.userId}</div>
                      <div className="text-gray-500 text-xs truncate">{order.user?.email}</div>
                    </td>
                    <td className="px-2 py-2">${order.totalAmount}</td>
                    <td className="px-2 py-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{order.paymentStatus}</span>
                    </td>
                    <td className="px-2 py-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' : order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>{order.status}</span>
                    </td>
                    <td className="px-2 py-2 whitespace-nowrap text-xs text-gray-900">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
                    <td className="px-2 py-2 text-center flex gap-1 justify-center">
                      <button className="text-pink-500 hover:text-pink-600" title="View"><Eye className="h-4 w-4" /></button>
                      <button className="text-pink-500 hover:text-pink-600" title="Edit"><Edit className="h-4 w-4" /></button>
                      <button className="text-red-600 hover:text-red-900" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div className="p-8 text-center text-gray-500">No orders found.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
