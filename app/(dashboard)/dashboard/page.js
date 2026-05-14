"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, PieChart as PieChartIcon, TrendingUp, PlusCircle, Edit3 } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";
import { useAuth } from "../../context/AuthContext";
import { usePortfolio } from "../../context/PortfolioContext";
import { useMarketData } from "../../context/MarketDataContext";

export default function DashboardPage() {
  const { user } = useAuth();
  const { netWorth, holdings, fetchPortfolioData } = usePortfolio();
  const { funds, fetchMarketData } = useMarketData();
  
  // Form State: Add Fund
  const [newFundName, setNewFundName] = useState('');
  const [newAmcName, setNewAmcName] = useState('');
  const [newNav, setNewNav] = useState('');

  // Form State: Update NAV
  const [updateFundId, setUpdateFundId] = useState('');
  const [updatedNav, setUpdatedNav] = useState('');
  
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    if (funds.length > 0 && !updateFundId) {
      setUpdateFundId(funds[0].id);
    }
  }, [funds, updateFundId]);

  const handleAddFund = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/funds`, {
        method: "POST", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fund_name: newFundName, amc_name: newAmcName, current_nav: Number(newNav) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setStatusMsg({ text: `Success! Added fund: ${newFundName}`, type: 'success' });
      setNewFundName(''); setNewAmcName(''); setNewNav('');
      fetchMarketData(); 
      fetchPortfolioData();
    } catch (err) {
      setStatusMsg({ text: err.message, type: 'error' });
    }
  };

  const handleUpdateNav = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/funds/${updateFundId}/nav`, {
        method: "PUT", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current_nav: Number(updatedNav) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update NAV");
      
      setStatusMsg({ text: `NAV Updated Successfully!`, type: 'success' });
      setUpdatedNav('');
      fetchMarketData(); 
      fetchPortfolioData();
    } catch (err) {
      setStatusMsg({ text: err.message, type: 'error' });
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl space-y-10">
      
      {statusMsg.text && (
        <div className={`p-4 rounded-xl font-bold text-sm ${statusMsg.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-900'}`}>
          {statusMsg.text}
        </div>
      )}

      {/* 1. TOP ROW: Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        
        {/* Net Worth Card */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-3xl p-8 text-white shadow-lg flex flex-col justify-center relative">
           <div className="flex items-center gap-2 mb-2 opacity-90 font-medium">Total Net Worth</div>
           <h2 className="text-4xl font-extrabold tracking-tight">₹{netWorth.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</h2>
           <p className="text-blue-100 text-xs mt-3 font-medium bg-white/20 inline-block w-max px-2.5 py-1.5 rounded-lg">Live Value</p>
        </div>
        
        {/* Holdings Summary */}
        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col justify-center relative">
           <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium z-10"><PieChartIcon size={18} /> Portfolio Distribution</div>
           {holdings.length > 0 ? (
             <div className="h-28 w-full mt-2">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={holdings.map(h => ({ name: h.fund_name, value: Number(h.current_value) }))}
                     cx="50%" cy="50%"
                     innerRadius={30} outerRadius={50}
                     paddingAngle={5}
                     dataKey="value"
                     stroke="none"
                   >
                     {holdings.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={['#1e3a8a', '#f97316', '#3b82f6', '#fb923c'][index % 4]} />
                     ))}
                   </Pie>
                   <Tooltip 
                     formatter={(value) => `₹${value.toLocaleString()}`} 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                     itemStyle={{ color: '#1e3a8a', fontWeight: 'bold' }}
                   />
                 </PieChart>
               </ResponsiveContainer>
             </div>
           ) : (
             <>
               <h2 className="text-3xl font-extrabold text-gray-900">{holdings.length} Funds</h2>
               <div className="mt-2 text-sm text-gray-500 truncate font-medium">No active holdings</div>
             </>
           )}
        </div>

        {/* Market Funds Summary */}
        <div className="bg-white rounded-3xl p-6 border border-gray-50 shadow-sm flex flex-col justify-center relative overflow-hidden">
           <div className="flex items-center gap-2 text-gray-500 mb-2 font-medium z-10"><TrendingUp size={18} /> Top Funds NAV</div>
           {funds.length > 0 ? (
             <div className="h-28 w-full mt-2">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={funds.slice(0, 4).map(f => ({ name: f.fund_name, nav: Number(f.current_nav) }))}>
                   <Tooltip 
                     cursor={{ fill: '#f3f4f6' }} 
                     formatter={(value) => `₹${value}`} 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                     itemStyle={{ color: '#f97316', fontWeight: 'bold' }}
                   />
                   <Bar dataKey="nav" fill="#f97316" radius={[6, 6, 6, 6]} barSize={24} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           ) : (
             <h2 className="text-3xl font-extrabold text-gray-900">{funds.length} Listed</h2>
           )}
        </div>
      </div>

      {/* 2. MIDDLE ROW: Fund Management Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        
        {/* Add Fund Form */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
             <PlusCircle size={20} className="text-blue-900" /> Add New Mutual Fund
          </h2>
          <form onSubmit={handleAddFund} className="flex flex-col gap-4">
            <input 
              type="text" placeholder="Fund Name (e.g. Parag Parikh Flexi)" value={newFundName} onChange={(e)=>setNewFundName(e.target.value)} required 
              className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-900 font-medium text-sm" 
            />
            <input 
              type="text" placeholder="AMC Name (e.g. PPFAS Mutual Fund)" value={newAmcName} onChange={(e)=>setNewAmcName(e.target.value)} required 
              className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-900 font-medium text-sm" 
            />
            <input 
              type="number" step="0.01" placeholder="Initial NAV (₹)" value={newNav} onChange={(e)=>setNewNav(e.target.value)} required 
              className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-900 font-medium text-sm" 
            />
            <button type="submit" className="w-full py-3.5 bg-blue-900 text-white font-bold rounded-2xl hover:bg-blue-800 shadow-lg">
              Publish Fund
            </button>
          </form>
        </div>

        {/* Update NAV Form */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
             <Edit3 size={20} className="text-orange-500" /> Update Fund NAV
          </h2>
          <p className="text-gray-500 text-sm mb-6">Updating the NAV here will automatically recalculate the Total Net Worth for all investors holding this fund.</p>
          <form onSubmit={handleUpdateNav} className="flex flex-col gap-4">
            <select 
              value={updateFundId} onChange={(e)=>setUpdateFundId(e.target.value)} required 
              className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-sm"
            >
              <option value="" disabled>Select a Fund to Update</option>
              {funds.map(f => <option key={f.id} value={f.id}>{f.fund_name} (Current NAV: ₹{f.current_nav})</option>)}
            </select>
            <input 
              type="number" step="0.01" placeholder="New NAV (₹)" value={updatedNav} onChange={(e)=>setUpdatedNav(e.target.value)} required 
              className="p-3.5 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium text-sm" 
            />
            <button type="submit" className="w-full py-3.5 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 shadow-lg">
              Update NAV
            </button>
          </form>
        </div>
      </div>

      {/* 3. BOTTOM ROW: Available Funds Table */}
      <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 mt-6 pb-6">
         <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2 tracking-tight">
             <TrendingUp size={22} className="text-blue-900" /> Market Funds Directory
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="pb-4 pl-2 font-semibold">Fund ID</th>
                  <th className="pb-4 font-semibold">Fund Name</th>
                  <th className="pb-4 font-semibold">AMC Name</th>
                  <th className="pb-4 text-right pr-2 font-semibold">Current NAV</th>
                </tr>
              </thead>
              <tbody>
                 {funds.length === 0 && (
                   <tr><td colSpan="4" className="py-4 text-center text-gray-500 text-sm font-medium">No funds found. Add one above!</td></tr>
                 )}
                 {funds.map(f => (
                   <tr key={f.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                     <td className="py-4 pl-2 font-bold text-gray-500 text-sm">#{f.id}</td>
                     <td className="py-4 font-extrabold text-gray-900 text-sm tracking-tight">{f.fund_name}</td>
                     <td className="py-4 text-gray-600 text-sm font-medium">{f.amc_name}</td>
                     <td className="py-4 font-extrabold text-blue-900 text-sm text-right pr-2 tracking-tight">₹{Number(f.current_nav).toFixed(2)}</td>
                   </tr>
                 ))}
              </tbody>
            </table>
          </div>
      </div>

    </div>
  );
}
