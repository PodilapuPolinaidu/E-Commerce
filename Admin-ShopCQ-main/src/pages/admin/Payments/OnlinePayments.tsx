import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const mockPayments = [
  { id: 'O001', customer: 'John Doe', amount: 1200, status: 'completed', createdAt: '2024-07-11T10:00:00Z' },
  { id: 'O002', customer: 'Jane Smith', amount: 800, status: 'pending', createdAt: '2024-07-10T15:30:00Z' },
];

export default function OnlinePayments() {
  const [payments] = useState(mockPayments);
  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Online Payments</h2>
      <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-black">ID</TableHead>
                <TableHead className="text-black">Customer</TableHead>
                <TableHead className="text-black">Amount</TableHead>
                <TableHead className="text-black">Status</TableHead>
                <TableHead className="text-black">Created At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>{p.customer}</TableCell>
                  <TableCell>₹{p.amount}</TableCell>
                  <TableCell>{p.status}</TableCell>
                  <TableCell>{new Date(p.createdAt).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
} 