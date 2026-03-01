// Example column definition for v8+:
// import { createColumnHelper } from "@tanstack/react-table";
// const columnHelper = createColumnHelper();
// const columns = [
//   columnHelper.accessor("orderNumber", { header: "Order #" }),
//   columnHelper.accessor("status", { header: "Status" }),
//   columnHelper.accessor("totalAmount", { header: "Total" }),
//   columnHelper.accessor(row => new Date(row.createdAt).toLocaleDateString(), { id: "date", header: "Date" }),
// ];

import React from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import { FaUserCircle, FaFileDownload, FaEye, FaCheckCircle, FaTimesCircle, FaTruck, FaClock } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';

export function AdvancedOrdersTable({ columns, data, page, totalPages, setPage }) {
  const [sorting, setSorting] = React.useState([]);
  const navigate = useNavigate();

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // Do not use internal pagination
  });

  return (
    <div className="space-y-4">
      <h3 className="font-semibold mb-4 text-lg">Today Orders</h3>
      <div className="space-y-4">
        {table.getRowModel().rows.length === 0 && (
          <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">No orders found.</div>
        )}
        {table.getRowModel().rows.map((row) => {
          const order = row.original as any;
          // Status badge with icon
          let statusIcon = <FaClock className="inline mr-1" />;
          let badgeColor = 'bg-gray-300 text-gray-800';
          if (order.status === 'DELIVERED') {
            statusIcon = <FaCheckCircle className="inline mr-1 text-green-500" />;
            badgeColor = 'bg-green-100 text-green-700';
          } else if (order.status === 'CANCELLED') {
            statusIcon = <FaTimesCircle className="inline mr-1 text-red-500" />;
            badgeColor = 'bg-red-100 text-red-700';
          } else if (order.status === 'PENDING') {
            statusIcon = <FaTruck className="inline mr-1 text-yellow-500" />;
            badgeColor = 'bg-yellow-100 text-yellow-800';
          } else if (order.status === 'PROCESSING') {
            statusIcon = <FaClock className="inline mr-1 text-blue-500" />;
            badgeColor = 'bg-blue-100 text-blue-700';
          }
          return (
            <div
              key={row.id}
              className="flex flex-col sm:flex-row items-center justify-between bg-white rounded-xl shadow-md p-4 gap-4 hover:shadow-lg transition group"
            >
              {/* Avatar/Icon */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <FaUserCircle className="text-3xl text-gray-300" />
                <div>
                  <div className="font-semibold text-gray-800 text-base">{order.orderNumber}</div>
                  <div className="text-xs text-gray-500">User ID: {order.userId}</div>
                </div>
              </div>
              {/* Status & Amount */}
              <div className="flex flex-col items-center sm:items-start gap-1 w-full sm:w-32">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center ${badgeColor}`}>{statusIcon}{order.status}</span>
                <span className="text-sm font-mono text-gray-700">₹{Number(order.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              {/* Date */}
              <div className="text-sm text-gray-500 w-full sm:w-28 text-center sm:text-left">
                {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}
              </div>
              {/* Actions */}
              <div className="flex gap-2 w-full sm:w-auto justify-center">
                <button
                  className="flex items-center gap-1 px-3 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition"
                  onClick={() => navigate('/delivery-boy/deliveries')}
                >
                  <FaEye /> View Details
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {/* External Pagination Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-2">
        <button
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
          className="px-4 py-1 rounded bg-gray-200 text-gray-700 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Previous
        </button>
        <span className="text-sm text-gray-600">
          Page {page} of {totalPages}
        </span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={page >= totalPages}
          className="px-4 py-1 rounded bg-gray-200 text-gray-700 font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Next
        </button>
      </div>
    </div>
  );
} 