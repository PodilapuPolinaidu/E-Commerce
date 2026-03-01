import { useState, useCallback } from 'react';
import {
  getDeliveryBoyPayments,
  getDeliveryBoyPaymentStats,
  getPendingDeliveryBoyWithdrawals,
  DeliveryBoyPayment,
  DeliveryBoyPaymentStats,
  DeliveryBoyWithdrawal,
} from '@/lib/api';

export function useDeliveryBoyPayments() {
  const [payments, setPayments] = useState<DeliveryBoyPayment[]>([]);
  const [stats, setStats] = useState<DeliveryBoyPaymentStats | null>(null);
  const [withdrawals, setWithdrawals] = useState<DeliveryBoyWithdrawal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const fetchPayments = useCallback(async (params?: any) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDeliveryBoyPayments(params);
      setPayments(data.payments || []);
      setTotal(data.total || 0);
      setPage(data.page || 1);
      setLimit(data.limit || 10);
      setTotalPages(data.totalPages || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async (params?: any) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDeliveryBoyPaymentStats(params);
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWithdrawals = useCallback(async (params?: any) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPendingDeliveryBoyWithdrawals(params);
      setWithdrawals(data.withdrawals || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch withdrawals');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    payments,
    stats,
    withdrawals,
    loading,
    error,
    total,
    page,
    limit,
    totalPages,
    fetchPayments,
    fetchStats,
    fetchWithdrawals,
    setPage,
    setLimit,
  };
} 