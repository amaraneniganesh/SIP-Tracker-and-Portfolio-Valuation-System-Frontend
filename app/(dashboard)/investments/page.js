"use client";

import { useMemo } from 'react';
import { Wallet, TrendingUp, PieChart } from 'lucide-react';
import { useAuth } from "../../context/AuthContext";
import { usePortfolio } from "../../context/PortfolioContext";

export default function InvestmentsPage() {
  const { user } = useAuth();
  const { holdings } = usePortfolio();

  const totalValue = useMemo(() => {
    return holdings.reduce((sum, item) => sum + Number(item.current_value), 0);
  }, [holdings]);

  if (!user) return null;

  return (
    <div className="max-w-6xl space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-3xl p-6 text-white shadow-sm">
           <div className="flex items-center gap-2 mb-4 opacity-80"><Wallet size={18} /> Total Portfolio Value</div>
           <h2 className="text-3xl font-bold">₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</h2>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col justify-center">
           <div className="flex items-center gap-2 text-gray-500 mb-2"><PieChart size={18} /> Unique Funds</div>
           <h2 className="text-3xl font-bold text-gray-900">{holdings.length} Active</h2>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col justify-center">
           <div className="flex items-center gap-2 text-gray-500 mb-2"><TrendingUp size={18} className="text-blue-900" /> Status</div>
           <h2 className="text-xl font-bold text-blue-900">Performing well</h2>
        </div>
      </div>

      {/* Detailed Holdings Table */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-50">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Holdings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="pb-4 font-semibold pl-2">Fund Name</th>
                <th className="pb-4 font-semibold">Total Units Owned</th>
                <th className="pb-4 font-semibold">Current NAV</th>
                <th className="pb-4 font-semibold text-right pr-4">Current Value</th>
              </tr>
            </thead>
            <tbody>
              {holdings.length === 0 && (
                <tr><td colSpan="4" className="py-8 text-center text-gray-400">No active investments found.</td></tr>
              )}
              {holdings.map((h, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-4 pl-2 font-bold text-sm text-gray-900">{h.fund_name}</td>
                  <td className="py-4 text-gray-600 text-sm font-medium">{Number(h.total_units).toFixed(4)}</td>
                  <td className="py-4 text-gray-600 text-sm">₹{Number(h.current_nav).toFixed(2)}</td>
                  <td className="py-4 font-bold text-blue-900 text-sm text-right pr-4">
                    ₹{Number(h.current_value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
