"use client";

import { useState, useEffect } from 'react';
import { useAuth } from "../../context/AuthContext";

export default function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/sips/transactions/${user.id}`)
    .then(res => res.json())
    .then(data => setTransactions(data))
    .catch(err => console.error(err));
  }, [user]);

  if (!user) return null;

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-50 max-w-5xl overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[500px]">
        <thead>
          <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
            <th className="pb-4 font-semibold pl-2">Fund Name</th>
            <th className="pb-4 font-semibold">Units</th>
            <th className="pb-4 font-semibold">NAV</th>
            <th className="pb-4 font-semibold">Date</th>
            <th className="pb-4 font-semibold text-right pr-4">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 && <tr><td colSpan="5" className="py-8 text-center text-gray-400">No transactions recorded yet.</td></tr>}
          {transactions.map((tx) => (
            <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50/50">
              <td className="py-4 pl-2 font-bold text-sm text-gray-900">{tx.fund_name}</td>
              <td className="py-4 text-gray-600 text-sm">{Number(tx.units_allotted).toFixed(4)}</td>
              <td className="py-4 text-gray-600 text-sm">₹{Number(tx.nav_at_transaction).toFixed(2)}</td>
              <td className="py-4 text-gray-500 text-xs">{new Date(tx.transaction_date).toLocaleDateString()}</td>
              <td className="py-4 font-bold text-blue-900 text-sm text-right pr-4">
                ₹{Number(tx.amount_paid).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
