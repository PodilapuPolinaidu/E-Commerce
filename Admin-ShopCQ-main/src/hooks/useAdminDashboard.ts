import { useState, useCallback } from 'react';
import {
  getDashboardOverview,
  getDashboardSalesSummary,
  getDashboardLowStockAlerts,
  getDashboardRecentOrders,
  getDashboardTopSellingProducts,
  getDashboardOrderStatusDistribution,
  getDashboardRevenueByPeriod,
  getDashboardUserGrowth,
  getDashboardAnalytics,
  getDashboardOrdersReport,
  exportDashboardOrdersReportCSV,
  exportDashboardOrdersReportPDF,
  getDeliveryBoyPayments,
  getDeliveryBoyPaymentStats,
  getPendingDeliveryBoyWithdrawals,
  approveDeliveryBoyWithdrawal,
  rejectDeliveryBoyWithdrawal,
  updateDeliveryBoyCommissionRate,
  addDeliveryBoyBonus,
  addDeliveryBoyPenalty
} from '@/lib/api';

export function useAdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [salesSummary, setSalesSummary] = useState(null);
  const [lowStock, setLowStock] = useState(null);
  const [recentOrders, setRecentOrders] = useState(null);
  const [topProducts, setTopProducts] = useState(null);
  const [orderStatus, setOrderStatus] = useState(null);
  const [revenueByPeriod, setRevenueByPeriod] = useState(null);
  const [userGrowth, setUserGrowth] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [ordersReport, setOrdersReport] = useState(null);
  const [deliveryBoyPayments, setDeliveryBoyPayments] = useState(null);
  const [deliveryBoyPaymentStats, setDeliveryBoyPaymentStats] = useState(null);
  const [pendingWithdrawals, setPendingWithdrawals] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true); setError(null);
    try { setOverview(await getDashboardOverview()); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchSalesSummary = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setSalesSummary(await getDashboardSalesSummary(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchLowStock = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setLowStock(await getDashboardLowStockAlerts(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchRecentOrders = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setRecentOrders(await getDashboardRecentOrders(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchTopProducts = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setTopProducts(await getDashboardTopSellingProducts(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchOrderStatus = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setOrderStatus(await getDashboardOrderStatusDistribution(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchRevenueByPeriod = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setRevenueByPeriod(await getDashboardRevenueByPeriod(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchUserGrowth = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setUserGrowth(await getDashboardUserGrowth(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchAnalytics = useCallback(async (params) => {
    setLoading(true); setError(null);
    try {
      const data = await getDashboardAnalytics(params);
      setAnalytics(data);
      if (data.topSellingProducts) setTopProducts(data.topSellingProducts);
    } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchOrdersReport = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setOrdersReport(await getDashboardOrdersReport(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchDeliveryBoyPayments = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setDeliveryBoyPayments(await getDeliveryBoyPayments(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchDeliveryBoyPaymentStats = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setDeliveryBoyPaymentStats(await getDeliveryBoyPaymentStats(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const fetchPendingWithdrawals = useCallback(async (params) => {
    setLoading(true); setError(null);
    try { setPendingWithdrawals(await getPendingDeliveryBoyWithdrawals(params)); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  // Actions
  const approveWithdrawal = useCallback(async (id) => {
    setLoading(true); setError(null);
    try { await approveDeliveryBoyWithdrawal(id); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const rejectWithdrawal = useCallback(async (id) => {
    setLoading(true); setError(null);
    try { await rejectDeliveryBoyWithdrawal(id); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const updateCommissionRate = useCallback(async (id, data) => {
    setLoading(true); setError(null);
    try { await updateDeliveryBoyCommissionRate(id, data); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const addBonus = useCallback(async (id, data) => {
    setLoading(true); setError(null);
    try { await addDeliveryBoyBonus(id, data); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  const addPenalty = useCallback(async (id, data) => {
    setLoading(true); setError(null);
    try { await addDeliveryBoyPenalty(id, data); } catch (e) { setError(e); }
    setLoading(false);
  }, []);

  return {
    overview, salesSummary, lowStock, recentOrders, topProducts, orderStatus, revenueByPeriod, userGrowth, analytics, ordersReport,
    deliveryBoyPayments, deliveryBoyPaymentStats, pendingWithdrawals,
    loading, error,
    fetchOverview, fetchSalesSummary, fetchLowStock, fetchRecentOrders, fetchTopProducts, fetchOrderStatus, fetchRevenueByPeriod, fetchUserGrowth, fetchAnalytics, fetchOrdersReport,
    fetchDeliveryBoyPayments, fetchDeliveryBoyPaymentStats, fetchPendingWithdrawals,
    approveWithdrawal, rejectWithdrawal, updateCommissionRate, addBonus, addPenalty
  };
} 