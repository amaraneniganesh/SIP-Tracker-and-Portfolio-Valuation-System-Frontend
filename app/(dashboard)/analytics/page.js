"use client";

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from "../../context/AuthContext";
import { usePortfolio } from "../../context/PortfolioContext";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Calculator, Download, TrendingUp, AlertCircle, ArrowUpDown } from 'lucide-react';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const { holdings, isLoadingPortfolio } = usePortfolio();
  const [transactions, setTransactions] = useState([]);
  const [sips, setSips] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sorting state for the performance table
  const [sortConfig, setSortConfig] = useState({ key: 'CurrentValue', direction: 'desc' });

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [txsRes, sipsRes] = await Promise.all([
          fetch(`/api/sips/transactions/${user.id}`).then(res => res.json()),
          fetch(`/api/sips/investor/${user.id}`).then(res => res.json())
        ]);

        setTransactions(Array.isArray(txsRes) ? txsRes : []);
        setSips(Array.isArray(sipsRes) ? sipsRes : []);
      } catch (err) {
        console.error("Failed to fetch analytics data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Derived Data Calculations
  const performanceData = useMemo(() => {
    return holdings.map(h => {
      const fundTxs = transactions.filter(t => t.fund_name === h.fund_name);
      const invested = fundTxs.reduce((sum, tx) => sum + Number(tx.amount_paid), 0);
      const currentVal = Number(h.current_value);
      const profit = currentVal - invested;
      const profitPercent = invested > 0 ? (profit / invested) * 100 : 0;

      return {
        fundName: h.fund_name,
        Invested: invested,
        CurrentValue: currentVal,
        Profit: profit,
        ProfitPercent: profitPercent,
      };
    });
  }, [holdings, transactions]);

  // Overall Portfolio Math
  const totalInvested = performanceData.reduce((sum, item) => sum + item.Invested, 0);
  const totalCurrentValue = performanceData.reduce((sum, item) => sum + item.CurrentValue, 0);
  const totalProfit = totalCurrentValue - totalInvested;
  const totalProfitPercent = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

  // Sorting Logic
  const sortedData = useMemo(() => {
    let sortableItems = [...performanceData];
    sortableItems.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sortableItems;
  }, [performanceData, sortConfig]);

  const requestSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  // SIP Wealth Projector Math (10 years at 12% expected return)
  const totalMonthlySip = sips.reduce((sum, sip) => sum + Number(sip.amount), 0);
  const monthlyRate = 12 / 100 / 12; // 1% per month
  const months = 10 * 12; // 120 months
  const projectedFutureValue = totalMonthlySip > 0 
    ? totalMonthlySip * (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate))
    : 0;

  // CSV Export
  const downloadCSV = () => {
    const headers = ["Fund Name,Invested Amount,Current Value,Profit (INR),Profit (%)"];
    const rows = sortedData.map(row => 
      `"${row.fundName}",${row.Invested},${row.CurrentValue},${row.Profit},${row.ProfitPercent.toFixed(2)}`
    );
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "kfintech_portfolio_performance.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user || loading || isLoadingPortfolio) return null;

  return (
    <div className="max-w-6xl space-y-8 pb-12">
      
      {/* 1. TOP ROW: Profit & Loss Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col justify-center">
           <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium">Total Invested Amount</div>
           <h2 className="text-3xl font-bold text-gray-900">₹{totalInvested.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</h2>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col justify-center">
           <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium">Current Portfolio Value</div>
           <h2 className="text-3xl font-bold text-gray-900">₹{totalCurrentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</h2>
        </div>

        <div className={`rounded-3xl p-6 shadow-sm flex flex-col justify-center text-white ${totalProfit >= 0 ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-red-500 to-red-600'}`}>
           <div className="flex items-center gap-2 mb-2 font-medium opacity-90"><TrendingUp size={18} /> Unrealized Profit/Loss</div>
           <div className="flex items-baseline gap-3">
             <h2 className="text-3xl font-extrabold tracking-tight">₹{Math.abs(totalProfit).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</h2>
             <span className="text-lg font-semibold px-2 py-1 bg-white/20 rounded-lg">{totalProfitPercent > 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%</span>
           </div>
        </div>
      </div>

      {/* 2. MIDDLE ROW: Chart & SIP Projector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-gray-50 shadow-sm">
           <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">Investment vs Current Value</h2>
           {performanceData.length > 0 ? (
             <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={performanceData} margin={{ top: 10, right: 0, left: 10, bottom: 0 }}>
                   <XAxis dataKey="fundName" tick={{fontSize: 10}} interval={0} angle={-15} textAnchor="end" height={60} />
                   <YAxis tick={{fontSize: 12}} tickFormatter={(val) => `₹${val/1000}k`} />
                   <Tooltip 
                     formatter={(value) => `₹${value.toLocaleString()}`}
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                   />
                   <Legend wrapperStyle={{ paddingTop: '20px' }} />
                   <Bar dataKey="Invested" fill="#1e3a8a" radius={[4, 4, 0, 0]} name="Invested (₹)" />
                   <Bar dataKey="CurrentValue" fill="#f97316" radius={[4, 4, 0, 0]} name="Current Value (₹)" />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           ) : (
             <div className="h-64 flex items-center justify-center text-gray-400 italic">No investment data available to chart.</div>
           )}
        </div>

        {/* SIP Projector Calculator */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-3xl p-6 md:p-8 text-white shadow-sm flex flex-col relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/10 rounded-bl-full -z-0"></div>
           <h2 className="text-xl font-bold mb-6 flex items-center gap-2 z-10"><Calculator size={20} /> 10-Year SIP Projector</h2>
           <p className="text-blue-100 text-sm mb-6 z-10 leading-relaxed">
             Assuming a standard <strong className="text-white">12% annual return</strong>, here is the projected future value of your current monthly active SIPs.
           </p>
           
           <div className="mt-auto space-y-4 z-10">
             <div className="flex justify-between items-center pb-3 border-b border-white/10">
               <span className="text-sm font-medium text-blue-100">Total Monthly SIP</span>
               <span className="font-bold">₹{totalMonthlySip.toLocaleString('en-IN')}</span>
             </div>
             <div>
               <span className="text-xs font-medium text-blue-100 uppercase tracking-wider block mb-1">Projected Value (10 Yrs)</span>
               <span className="text-3xl font-extrabold text-orange-500">₹{projectedFutureValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
             </div>
           </div>
        </div>
      </div>

      {/* 3. BOTTOM ROW: Interactive Table with Export */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-50 overflow-x-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 min-w-[600px]">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
             <AlertCircle size={20} className="text-blue-900" /> Portfolio Performance
          </h2>
          <button 
            onClick={downloadCSV}
            className="px-5 py-2.5 bg-orange-50 text-orange-600 hover:bg-orange-100 hover:text-orange-800 font-bold rounded-xl text-sm transition-colors flex items-center gap-2 shadow-sm"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>

        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
              <th className="pb-4 font-semibold pl-2 cursor-pointer hover:text-gray-600 transition-colors" onClick={() => requestSort('fundName')}>
                <div className="flex items-center gap-1">Fund Name <ArrowUpDown size={12}/></div>
              </th>
              <th className="pb-4 font-semibold cursor-pointer hover:text-gray-600 transition-colors" onClick={() => requestSort('Invested')}>
                <div className="flex items-center gap-1">Invested <ArrowUpDown size={12}/></div>
              </th>
              <th className="pb-4 font-semibold cursor-pointer hover:text-gray-600 transition-colors" onClick={() => requestSort('CurrentValue')}>
                <div className="flex items-center gap-1">Current Value <ArrowUpDown size={12}/></div>
              </th>
              <th className="pb-4 font-semibold text-right pr-4 cursor-pointer hover:text-gray-600 transition-colors justify-end" onClick={() => requestSort('ProfitPercent')}>
                <div className="flex items-center justify-end gap-1">P&L (%) <ArrowUpDown size={12}/></div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.length === 0 && <tr><td colSpan="4" className="py-8 text-center text-gray-400">No performance data available.</td></tr>}
            {sortedData.map((row, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="py-4 pl-2 font-bold text-sm text-gray-900">{row.fundName}</td>
                <td className="py-4 text-gray-600 text-sm font-medium">₹{row.Invested.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                <td className="py-4 font-bold text-blue-900 text-sm">₹{row.CurrentValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                <td className={`py-4 font-bold text-sm text-right pr-4 ${row.ProfitPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {row.ProfitPercent > 0 ? '+' : ''}{row.ProfitPercent.toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
