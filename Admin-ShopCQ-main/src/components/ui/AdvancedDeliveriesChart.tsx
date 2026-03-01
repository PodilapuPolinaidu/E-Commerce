import React from "react";
import {
  ResponsiveContainer, BarChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from "recharts";

export function AdvancedDeliveriesChart({ data }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-semibold mb-2">Weekly Deliveries & Earnings</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="week" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip />
          <Legend />
          <Bar yAxisId="left" dataKey="deliveries" fill="#3b82f6" name="Deliveries" />
          <Line yAxisId="right" type="monotone" dataKey="earnings" stroke="#10b981" name="Earnings" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
} 