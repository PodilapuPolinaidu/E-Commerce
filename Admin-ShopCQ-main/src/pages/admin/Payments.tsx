import React, { useEffect, useState } from 'react';
import api from '@/lib/api';

const statusOptions = ['', 'PENDING', 'COMPLETED', 'FAILED', 'WITHDRAWN'];
const typeOptions = ['', 'CREDIT', 'DEBIT', 'BONUS', 'PENALTY'];
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    deliveryBoyId: '',
    status: '',
    type: '',
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: '',
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deliveryBoys, setDeliveryBoys] = useState([]);

  // Fetch delivery boys for name mapping
  useEffect(() => {
    api.get('/delivery-boys', { params: { limit: 1000 } })
      .then(res => setDeliveryBoys(res.data.data || res.data || []))
      .catch(() => setDeliveryBoys([]));
  }, []);

  // Fetch stats
  useEffect(() => {
    api.get('/dashboard/delivery-boy-payments/stats', { params: { period: 'week' } })
      .then(res => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  // Fetch payments
  useEffect(() => {
    setLoading(true);
    api.get('/dashboard/delivery-boy-payments', {
      params: {
        deliveryBoyId: filters.deliveryBoyId || undefined,
        status: filters.status || undefined,
        type: filters.type || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        minAmount: filters.minAmount || undefined,
        maxAmount: filters.maxAmount || undefined,
        page,
        limit,
      }
    })
      .then(res => {
        setPayments(res.data.payments);
        setTotalPages(res.data.totalPages || 1);
        setTotal(res.data.total || 0);
      })
      .finally(() => setLoading(false));
  }, [filters, page, limit]);

  // Action handlers
  const handleApprove = async (id) => {
    setActionLoading(true);
    await api.patch(`/dashboard/delivery-boy-payments/${id}/approve`);
    setPage(1); // refetch
    setActionLoading(false);
  };
  const handleReject = async (id) => {
    setActionLoading(true);
    await api.patch(`/dashboard/delivery-boy-payments/${id}/reject`);
    setPage(1); // refetch
    setActionLoading(false);
  };
  const handleBonus = async (deliveryBoyId) => {
    const amount = prompt('Enter bonus amount:');
    if (!amount) return;
    setActionLoading(true);
    await api.post(`/dashboard/delivery-boys/${deliveryBoyId}/bonus`, { amount: Number(amount), reason: 'Manual bonus' });
    setPage(1);
    setActionLoading(false);
  };
  const handlePenalty = async (deliveryBoyId) => {
    const amount = prompt('Enter penalty amount:');
    if (!amount) return;
    setActionLoading(true);
    await api.post(`/dashboard/delivery-boys/${deliveryBoyId}/penalty`, { amount: Number(amount), reason: 'Manual penalty' });
    setPage(1);
    setActionLoading(false);
  };

  // Map deliveryBoyId to name
  const getDeliveryBoyName = (id) => {
    const boy = deliveryBoys.find(b => String(b.id) === String(id));
    return boy ? boy.name : id;
  };

  // Export CSV for current filters
  const handleExportCSV = async () => {
    const params = new URLSearchParams({
      ...filters,
      page: page.toString(),
      limit: limit.toString(),
    });
    window.open(`/admin/dashboard/delivery-boy-payments/csv?${params.toString()}`, '_blank');
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Delivery Boy Payments</h1>
      {/* Stats */}
      {stats && (
        <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded shadow">
            <div className="text-xs text-gray-500">Total Payments</div>
            <div className="text-lg font-bold">{stats.totalPayments}</div>
          </div>
          <div className="bg-green-50 p-4 rounded shadow">
            <div className="text-xs text-gray-500">Total Amount</div>
            <div className="text-lg font-bold">₹{stats.totalAmount}</div>
          </div>
          <div className="bg-purple-50 p-4 rounded shadow">
            <div className="text-xs text-gray-500">Total Commissions</div>
            <div className="text-lg font-bold">₹{stats.totalCommissions}</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded shadow">
            <div className="text-xs text-gray-500">Pending Withdrawals</div>
            <div className="text-lg font-bold">₹{stats.pendingWithdrawals}</div>
          </div>
        </div>
      )}
      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Delivery Boy</label>
          <select
            value={filters.deliveryBoyId}
            onChange={e => setFilters(f => ({ ...f, deliveryBoyId: e.target.value }))}
            className="border rounded px-2 py-1 text-sm min-w-[120px]"
          >
            <option value="">All</option>
            {deliveryBoys.map(boy => (
              <option key={boy.id} value={boy.id}>{boy.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Status</label>
          <select
            value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
            className="border rounded px-2 py-1 text-sm"
          >
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>{opt || 'All'}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Type</label>
          <select
            value={filters.type}
            onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
            className="border rounded px-2 py-1 text-sm"
          >
            {typeOptions.map(opt => (
              <option key={opt} value={opt}>{opt || 'All'}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))}
            className="border rounded px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))}
            className="border rounded px-2 py-1 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Min Amount</label>
          <input
            type="number"
            value={filters.minAmount}
            onChange={e => setFilters(f => ({ ...f, minAmount: e.target.value }))}
            className="border rounded px-2 py-1 text-sm"
            placeholder="0"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Max Amount</label>
          <input
            type="number"
            value={filters.maxAmount}
            onChange={e => setFilters(f => ({ ...f, maxAmount: e.target.value }))}
            className="border rounded px-2 py-1 text-sm"
            placeholder=""
          />
        </div>
        <button
          className="bg-gray-200 px-3 py-1 rounded text-sm"
          onClick={() => setFilters({ deliveryBoyId: '', status: '', type: '', startDate: '', endDate: '', minAmount: '', maxAmount: '' })}
        >
          Clear Filters
        </button>
        <button
          className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
          onClick={handleExportCSV}
        >
          Export CSV
        </button>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Page Size</label>
          <select
            value={limit}
            onChange={e => { setLimit(Number(e.target.value)); setPage(1); }}
            className="border rounded px-2 py-1 text-sm"
          >
            {PAGE_SIZE_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>
      {/* Table */}
      {loading ? (
        <div>Loading...</div>
      ) : payments.length === 0 ? (
        <div>No payments found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border">
            <thead>
              <tr>
                <th className="px-4 py-2 border">ID</th>
                <th className="px-4 py-2 border">Delivery Boy</th>
                <th className="px-4 py-2 border">Amount</th>
                <th className="px-4 py-2 border">Status</th>
                <th className="px-4 py-2 border">Date</th>
                <th className="px-4 py-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(payment => (
                <tr key={payment.id}>
                  <td className="px-4 py-2 border">{payment.id}</td>
                  <td className="px-4 py-2 border">{getDeliveryBoyName(payment.deliveryBoyId)}</td>
                  <td className="px-4 py-2 border">{payment.amount}</td>
                  <td className="px-4 py-2 border">{payment.status}</td>
                  <td className="px-4 py-2 border">{payment.createdAt ? new Date(payment.createdAt).toLocaleString() : ''}</td>
                  <td className="px-4 py-2 border space-x-2">
                    <button
                      className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs"
                      disabled={actionLoading}
                      onClick={() => handleApprove(payment.id)}
                    >Approve</button>
                    <button
                      className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs"
                      disabled={actionLoading}
                      onClick={() => handleReject(payment.id)}
                    >Reject</button>
                    <button
                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                      disabled={actionLoading}
                      onClick={() => handleBonus(payment.deliveryBoyId)}
                    >Bonus</button>
                    <button
                      className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs"
                      disabled={actionLoading}
                      onClick={() => handlePenalty(payment.deliveryBoyId)}
                    >Penalty</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-xs text-gray-500">Page {page} of {totalPages} ({total} results)</div>
            <div className="space-x-2">
              <button
                className="px-3 py-1 rounded bg-gray-200 text-sm"
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >Prev</button>
              <button
                className="px-3 py-1 rounded bg-gray-200 text-sm"
                disabled={page === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              >Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 