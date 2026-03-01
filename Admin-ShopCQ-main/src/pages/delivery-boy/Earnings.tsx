import React from 'react';

const earningsSummary = {
  total: 12500,
  currency: '₹',
};

const payouts = [
  { date: '2024-06-01', orderId: 'ORD1234', amount: 250, status: 'Paid' },
  { date: '2024-05-31', orderId: 'ORD1233', amount: 300, status: 'Paid' },
  { date: '2024-05-30', orderId: 'ORD1232', amount: 200, status: 'Pending' },
  { date: '2024-05-29', orderId: 'ORD1231', amount: 400, status: 'Paid' },
];

export default function Earnings() {
  return (
    <div className="max-w-2xl mx-auto p-4 mt-8 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold text-pink-600 mb-2">Earnings</h1>
      <div className="mb-6">
        <div className="text-gray-600">Total Earnings</div>
        <div className="text-3xl font-bold text-green-600">{earningsSummary.currency}{earningsSummary.total.toLocaleString()}</div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-pink-50">
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">Order ID</th>
              <th className="px-4 py-2 text-left">Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((p, idx) => (
              <tr key={idx} className="border-b">
                <td className="px-4 py-2">{p.date}</td>
                <td className="px-4 py-2">{p.orderId}</td>
                <td className="px-4 py-2">{earningsSummary.currency}{p.amount}</td>
                <td className={`px-4 py-2 font-semibold ${p.status === 'Paid' ? 'text-green-600' : 'text-yellow-600'}`}>{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
} 