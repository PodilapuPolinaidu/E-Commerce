import React, { useEffect, useMemo, useState } from "react";
import { StatCard } from "@/components/ui/StatCard";
import { AdvancedDeliveriesChart } from "@/components/ui/AdvancedDeliveriesChart";
import { AdvancedOrdersTable } from "@/components/ui/AdvancedOrdersTable";
import { FaBox, FaTruck, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { createColumnHelper } from "@tanstack/react-table";
import { useNavigate } from 'react-router-dom';

type Stats = {
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
};

export default function DeliveryBoyDashboard({ deliveryBoyId }) {
  const [stats, setStats] = useState<Stats>({ totalOrders: 0, pendingOrders: 0, deliveredOrders: 0, cancelledOrders: 0 });
  const [chartData, setChartData] = useState([]);
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  // Fallback test data for the chart
  const testChartData = [
    { week: "2024-06-01", deliveries: 5, earnings: 100 },
    { week: "2024-06-02", deliveries: 8, earnings: 150 },
    { week: "2024-06-03", deliveries: 2, earnings: 50 },
  ];
  // Use fallback if chartData is empty
  const chartDataToShow = chartData && chartData.length ? chartData : testChartData;

  useEffect(() => {
    const token = localStorage.getItem('deliveryBoyToken');
    const headers = token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };

    fetch(`/orders/delivery-boy/stats?deliveryBoyId=${deliveryBoyId}&period=week`, { headers })
      .then(res => res.json())
      .then(setStats);

    fetch(`/orders/delivery-boy/stats?deliveryBoyId=${deliveryBoyId}&period=week`, { headers })
      .then(res => res.json())
      .then(data => {
        console.log("Chart API response:", data);
        // Map API fields to chart fields for the chart
        const periodStats = (data.periodStats || []).map(item => ({
          week: item.period || '',           // X axis label
          deliveries: item.delivered ?? 0,   // Bar (delivered orders)
          earnings: item.orders ?? 0,        // Line (total orders, or set to 0 if you don't want a line)
        }));
        setChartData(periodStats);
      });

    fetch(`/orders/delivery-boy?deliveryBoyId=${deliveryBoyId}&page=${page}&limit=20&sort=desc`, { headers })
      .then(res => res.json())
      .then(data => {
        setOrders(data.orders || []);
        setTotalPages(data.totalPages || 1);
      });
  }, [deliveryBoyId, page]);

  const columnHelper = createColumnHelper();
  const columns = useMemo(() => [
    columnHelper.accessor("orderNumber", { header: "Order #" }),
    columnHelper.accessor("status", { header: "Status" }),
    columnHelper.accessor("totalAmount", { header: "Total" }),
    columnHelper.accessor(
      (row: any) => new Date(row.createdAt).toLocaleDateString(),
      { id: "date", header: "Date" }
    ),
  ], [columnHelper]);

  // Filter orders to only today's orders for the dashboard
  const today = new Date();
  const isToday = (dateString) => {
    const d = new Date(dateString);
    return d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate();
  };
  const todaysOrders = orders.filter(order => isToday(order.createdAt));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Deliveries" value={stats.totalOrders || 0} icon={<FaBox />} colorTheme="blue" />
        <StatCard title="Pending" value={stats.pendingOrders || 0} icon={<FaTruck />} colorTheme="yellow" />
        <StatCard title="Completed" value={stats.deliveredOrders || 0} icon={<FaCheckCircle />} colorTheme="green" />
        <StatCard title="Cancelled" value={stats.cancelledOrders || 0} icon={<FaTimesCircle />} colorTheme="red" />
      </div>
      <AdvancedDeliveriesChart data={chartDataToShow} />
      <AdvancedOrdersTable columns={columns} data={todaysOrders}
        page={page}
        totalPages={totalPages}
        setPage={setPage}
      />
    </div>
  );
} 