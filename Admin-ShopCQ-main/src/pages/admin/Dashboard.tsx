import React, { useState, useEffect } from 'react';
import { apiService } from '@/lib/api';
import { StatsCard } from '../../components/ui/StatsCard';
import { 
  Package, Users, Clipboard, Zap, TrendingUp, ShoppingCart, 
  DollarSign, Eye, MoreVertical, Calendar, Filter, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { toast } from 'sonner';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getDashboardOrdersReport } from '@/lib/api';

export const Dashboard = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [reportStatus, setReportStatus] = useState('any');
  const [reportResult, setReportResult] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState(null);

  const {
    overview,
    salesSummary,
    lowStock,
    recentOrders,
    topProducts,
    orderStatus,
    revenueByPeriod,
    loading,
    error,
    fetchOverview,
    fetchSalesSummary,
    fetchLowStock,
    fetchRecentOrders,
    fetchTopProducts,
    fetchOrderStatus,
    fetchRevenueByPeriod,
    userGrowth,
    fetchUserGrowth,
    analytics,
    fetchAnalytics
  } = useAdminDashboard();

  useEffect(() => {
    fetchOverview();
    fetchSalesSummary({ period: 'monthly', limit: 12 });
    fetchLowStock({ threshold: 10 });
    fetchRecentOrders({ limit: 5 });
    fetchTopProducts({ limit: 5 });
    fetchOrderStatus({});
    fetchRevenueByPeriod({ period: 'monthly', limit: 12 });
    fetchUserGrowth({ months: 12 });
    fetchAnalytics({});
  }, [
    fetchOverview, fetchSalesSummary, fetchLowStock, fetchRecentOrders, fetchTopProducts,
    fetchOrderStatus, fetchRevenueByPeriod, fetchUserGrowth, fetchAnalytics
  ]);

  console.log('Analytics in Dashboard:', analytics);

  const stats = overview || {
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    averageOrderValue: 0,
    lowStockProducts: 0,
    recentOrders: [],
    topProducts: []
  };

  const revenueData = revenueByPeriod || [
    { period: 'Jan 2025', revenue: 0, orders: 0 },
    { period: 'Feb 2025', revenue: 0, orders: 0 },
    { period: 'Mar 2025', revenue: 0, orders: 0 },
    { period: 'Apr 2025', revenue: 0, orders: 0 },
    { period: 'May 2025', revenue: 0, orders: 0 },
    { period: 'Jun 2025', revenue: 0, orders: 0 },
    { period: 'Jul 2025', revenue: 0, orders: 0 },
  ];

  const orderStatusData = orderStatus || [
    { status: 'PENDING', count: 0, percentage: 0 },
    { status: 'CONFIRMED', count: 0, percentage: 0 },
    { status: 'SHIPPED', count: 0, percentage: 0 },
    { status: 'DELIVERED', count: 0, percentage: 0 },
    { status: 'CANCELLED', count: 0, percentage: 0 },
  ];

  const lowStockProducts = (lowStock && lowStock.products) || [];

  type StatsCardType = {
    title: string;
    value: string;
    icon: JSX.Element;
    change: string;
    changeType: 'increase' | 'decrease';
    color: 'green' | 'blue' | 'orange' | 'red' | 'purple';
  };

  const statsCards: StatsCardType[] = [
    {
      title: 'Total Revenue',
      value: `₹${stats.totalRevenue?.toLocaleString?.() ?? 0}`,
      icon: <DollarSign className="w-8 h-8 text-pink-500" />, change: `₹${stats.averageOrderValue?.toLocaleString?.() ?? 0} avg`, changeType: 'increase', color: 'green'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders?.toLocaleString?.() ?? 0,
      icon: <ShoppingCart className="w-8 h-8 text-pink-500" />, change: `${stats.pendingOrders ?? 0} pending`, changeType: 'increase', color: 'blue'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers?.toLocaleString?.() ?? 0,
      icon: <Users className="w-8 h-8 text-pink-500" />, change: `${stats.completedOrders ?? 0} completed`, changeType: 'increase', color: 'orange'
    },
    {
      title: 'Low Stock Alert',
      value: stats.lowStockProducts?.toString?.() ?? '0',
      icon: <Package className="w-8 h-8 text-pink-500" />, change: `${stats.cancelledOrders ?? 0} cancelled`, changeType: 'decrease', color: 'red'
    }
  ];

  const recentOrdersList = (recentOrders && recentOrders.orders) || stats.recentOrders || [];
  // Use analytics.topSellingProducts if available for top products
  const topProductsList = analytics?.topSellingProducts ?? (Array.isArray(topProducts) ? topProducts : (topProducts?.products ?? stats.topProducts ?? []));
  console.log('Analytics:', analytics);
  console.log('Top Products List:', topProductsList);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading dashboard: {error.message || error.toString()}</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return '#fbbf24';
      case 'CONFIRMED': return '#3b82f6';
      case 'SHIPPED': return '#8b5cf6';
      case 'DELIVERED': return '#10b981';
      case 'CANCELLED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'SHIPPED': return 'bg-purple-100 text-purple-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleFetchReport = async () => {
    setReportLoading(true); setReportError(null);
    try {
      const data = await getDashboardOrdersReport({
        startDate: reportStartDate,
        endDate: reportEndDate,
        status: reportStatus === 'any' ? undefined : reportStatus
      });
      setReportResult(data);
    } catch (e) {
      setReportError(e);
    }
    setReportLoading(false);
  };

  return (
    <div className="pt-6 px-4 lg:px-6 max-w-7xl mx-auto w-full min-h-[calc(100vh-4rem)] space-y-6 bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-pink-600 animate-fadeIn">Dashboard</h1>
          <p className="mt-2 text-gray-600">Welcome back! Here's what's happening with your store.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <Button
            onClick={fetchOverview}
            variant="outline"
            className="flex items-center space-x-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>Last 7 days</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setTimeRange('7d')}>Last 7 days</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeRange('30d')}>Last 30 days</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeRange('90d')}>Last 90 days</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
            <TrendingUp className="h-4 w-4 mr-2" />
            View Reports
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            change={stat.change}
            changeType={stat.changeType}
            color={stat.color}
          />
        ))}
      </div>

      {/* Analytics Overview Card */}
      {analytics && (
        <Card className="shadow-lg border-0 mt-6">
          <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <Zap className="h-5 w-5 text-indigo-600" />
              <span>Analytics Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-gray-500">Total Orders</p>
                <p className="text-lg font-bold">{analytics.overview?.totalOrders ?? '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Revenue</p>
                <p className="text-lg font-bold">₹{analytics.overview?.totalRevenue ?? '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Users</p>
                <p className="text-lg font-bold">{analytics.overview?.totalUsers ?? '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Avg Order Value</p>
                <p className="text-lg font-bold">₹{analytics.overview?.averageOrderValue ?? '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 shadow-lg border-0">
          <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span>Revenue Overview</span>
            </CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Export Data</DropdownMenuItem>
                <DropdownMenuItem>View Details</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="period" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Line 
                  type="monotone"
                  dataKey="revenue" 
                  stroke="url(#colorRevenue)" 
                  strokeWidth={3}
                  dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone"
                  dataKey="orders" 
                  stroke="url(#colorOrders)" 
                  strokeWidth={3}
                  dot={{ fill: '#82ca9d', strokeWidth: 2, r: 4 }}
                />
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8884d8" />
                    <stop offset="100%" stopColor="#82ca9d" />
                  </linearGradient>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ffc658" />
                    <stop offset="100%" stopColor="#ff7300" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Order Status Distribution */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <Package className="h-5 w-5 text-purple-600" />
              <span>Order Status Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ status, percentage }) => `${status} ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {orderStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* User Growth Chart Section */}
      <Card className="shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b">
          <CardTitle className="text-lg font-semibold flex items-center space-x-2">
            <Users className="h-5 w-5 text-blue-600" />
            <span>User Growth (Last 12 Months)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={userGrowth || []} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
              <Line type="monotone" dataKey="newUsers" stroke="#8884d8" strokeWidth={3} dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }} name="New Users" />
              <Line type="monotone" dataKey="totalUsers" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }} name="Total Users" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Low Stock Alerts & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-red-50 to-pink-50 border-b">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <Package className="h-5 w-5 text-red-600" />
              <span>Low Stock Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((product: any, index) => (
                  <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-500 to-pink-600 flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {product.productName?.charAt?.(0)?.toUpperCase() ?? ''}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{product.productName}</p>
                          <p className="text-sm text-gray-500">Stock: {product.stockQuantity}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">₹{product.price}</p>
                        <Badge className="bg-red-100 text-red-800">
                          Low Stock
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No low stock products
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <Clipboard className="h-5 w-5 text-green-600" />
              <span>Recent Orders</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {recentOrdersList.length > 0 ? (
                recentOrdersList.map((order, index) => (
                  <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {order.user?.name?.charAt?.(0)?.toUpperCase() ?? ''}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{order.user?.name ?? 'N/A'}</p>
                          <p className="text-sm text-gray-500">
                            {order.orderItems && order.orderItems.length > 0
                              ? order.orderItems.map(item => item.productName).join(', ')
                              : 'No products'}
                          </p>
                          <p className="text-xs text-gray-400">Order #: {order.orderNumber}</p>
                          <p className="text-xs text-gray-400">Payment: {order.paymentStatus}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">₹{order.totalAmount}</p>
                        <Badge className={getStatusBadgeColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No recent orders
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 border-b">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <Zap className="h-5 w-5 text-orange-600" />
              <span>Top Products</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {topProductsList.length > 0 ? (
                topProductsList.map((product, index) => (
                  <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{product.productName}</p>
                          <p className="text-sm text-gray-500">{product.totalSold} sold</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">₹{product.totalRevenue}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No top products found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Report Section */}
      <Card className="shadow-lg border-0 mt-6">
        <CardHeader className="bg-gradient-to-r from-pink-50 to-yellow-50 border-b">
          <CardTitle className="text-lg font-semibold flex items-center space-x-2">
            <Clipboard className="h-5 w-5 text-pink-600" />
            <span>Orders Report</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {/* Export Buttons */}
          <div className="flex flex-row gap-2 mb-4">
            <Button
              variant="outline"
              onClick={async () => {
                if (!reportStartDate || !reportEndDate) return;
                const params = new URLSearchParams({
                  startDate: reportStartDate,
                  endDate: reportEndDate,
                  ...(reportStatus !== 'any' && reportStatus ? { status: reportStatus } : {})
                });
                const url = `/admin/dashboard/report/orders/csv?${params.toString()}`;
                const token = localStorage.getItem('token');
                const res = await fetch(url, {
                  headers: {
                    Authorization: token ? `Bearer ${token}` : '',
                  },
                });
                if (!res.ok) {
                  alert('Failed to download CSV file');
                  return;
                }
                const blob = await res.blob();
                const link = document.createElement('a');
                link.href = window.URL.createObjectURL(blob);
                link.download = 'orders-export.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
              }}
              disabled={!reportStartDate || !reportEndDate}
            >
              Export CSV
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                if (!reportStartDate || !reportEndDate) return;
                const params = new URLSearchParams({
                  startDate: reportStartDate,
                  endDate: reportEndDate,
                  ...(reportStatus !== 'any' && reportStatus ? { status: reportStatus } : {})
                });
                const url = `/admin/dashboard/report/orders/pdf?${params.toString()}`;
                const token = localStorage.getItem('token');
                const res = await fetch(url, {
                  headers: {
                    Authorization: token ? `Bearer ${token}` : '',
                  },
                });
                if (!res.ok) {
                  alert('Failed to download PDF file');
                  return;
                }
                const blob = await res.blob();
                const link = document.createElement('a');
                link.href = window.URL.createObjectURL(blob);
                link.download = 'orders-export.pdf';
                document.body.appendChild(link);
                link.click();
                link.remove();
              }}
              disabled={!reportStartDate || !reportEndDate}
            >
              Export PDF
            </Button>
          </div>
          <div className="flex flex-col md:flex-row md:items-end gap-4 mb-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Start Date</label>
              <Input type="date" value={reportStartDate} onChange={e => setReportStartDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">End Date</label>
              <Input type="date" value={reportEndDate} onChange={e => setReportEndDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Status</label>
              <Select value={reportStatus} onValueChange={setReportStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="SHIPPED">Shipped</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleFetchReport} disabled={reportLoading || !reportStartDate || !reportEndDate}>
              {reportLoading ? 'Loading...' : 'Get Report'}
            </Button>
          </div>
          {reportError && <div className="text-red-500 mb-2">Error: {reportError.message || reportError.toString()}</div>}
          {reportResult && (
            <div>
              <div className="mb-2 text-sm text-gray-700">Total Orders: {reportResult.totalOrders} | Total Revenue: ₹{reportResult.totalRevenue}</div>
              {reportResult.orders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-pink-50">
                        <th className="px-4 py-2 text-left">Order #</th>
                        <th className="px-4 py-2 text-left">User</th>
                        <th className="px-4 py-2 text-left">Amount</th>
                        <th className="px-4 py-2 text-left">Status</th>
                        <th className="px-4 py-2 text-left">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportResult.orders.map((order, idx) => (
                        <tr key={idx} className="border-b">
                          <td className="px-4 py-2">{order.orderNumber}</td>
                          <td className="px-4 py-2">{order.user?.name ?? 'N/A'}</td>
                          <td className="px-4 py-2">₹{order.totalAmount}</td>
                          <td className="px-4 py-2">{order.status}</td>
                          <td className="px-4 py-2">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500">No orders found for the selected criteria.</div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};