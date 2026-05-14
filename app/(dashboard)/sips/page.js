"use client";

import { useState, useEffect, useCallback } from 'react';
import { Target, PlayCircle, Plus } from 'lucide-react';
import { useAuth } from "../../context/AuthContext";
import { useMarketData } from "../../context/MarketDataContext";
import { usePortfolio } from "../../context/PortfolioContext";

export default function SipManagerPage() {
  const { user } = useAuth();
  const { funds, isLoadingMarketData } = useMarketData();
  const { fetchPortfolioData } = usePortfolio();
  const [sips, setSips] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });

  // Create Form State
  const [createFundId, setCreateFundId] = useState('');
  const [createAmount, setCreateAmount] = useState('');
  const [createDate, setCreateDate] = useState('');

  const fetchSips = useCallback(() => {
    if (!user) return;
    fetch(`/api/sips/investor/${user.id}`)
    .then(res => {
      if (!res.ok) throw new Error('API Route Not Found (404) - Check Backend');
      return res.json();
    })
    .then(data => setSips(data))
    .catch(err => {
      console.warn(err.message);
      setSips([]); 
    });
  }, [user]);

  useEffect(() => {
    if (funds.length > 0 && !createFundId) {
      setCreateFundId(funds[0].id);
    }
  }, [funds, createFundId]);

  useEffect(() => {
    if (!user) return;
    // Fetch user's active SIPs
    fetchSips();
  }, [user, fetchSips]);

  const handleCreateSip = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/sips`, {
        method: "POST", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          investor_id: user.id, 
          fund_id: createFundId, 
          amount: Number(createAmount), 
          execution_date: Number(createDate) 
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setStatusMsg({ text: `SIP Created Successfully! ID: ${data.data.id}`, type: 'success' });
      setCreateAmount(''); setCreateDate('');
      fetchSips(); // Refresh the table automatically
    } catch (err) {
      setStatusMsg({ text: err.message, type: 'error' });
    }
  };

  const handleProcessSip = async (sipId) => {
    try {
      setStatusMsg({ text: `Processing SIP #${sipId}...`, type: 'success' });
      const res = await fetch(`/api/sips/${sipId}/process`, {
        method: "POST", 
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process");
      
      setStatusMsg({ text: `Installment Processed Successfully for SIP #${sipId}!`, type: 'success' });
      fetchPortfolioData(); // refresh the global holdings since they bought new units
    } catch (err) {
      setStatusMsg({ text: err.message, type: 'error' });
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl space-y-6 pb-12">
      {statusMsg.text && (
        <div className={`p-4 rounded-xl font-bold text-sm ${statusMsg.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-900'}`}>
          {statusMsg.text}
        </div>
      )}

      {/* TOP ROW: Create SIP Form */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-50 max-w-2xl">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Plus size={20} className="text-blue-900" /> Start New SIP
        </h2>
        <form onSubmit={handleCreateSip} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 flex flex-col gap-4">
            <select 
              value={createFundId} onChange={(e)=>setCreateFundId(e.target.value)} required 
              className="p-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-900 font-medium text-sm w-full"
            >
              <option value="" disabled>Select a Mutual Fund</option>
              {funds.map(f => <option key={f.id} value={f.id}>{f.fund_name} (NAV: ₹{f.current_nav})</option>)}
            </select>
            <div className="flex flex-col sm:flex-row gap-4">
              <input 
                type="number" placeholder="Amount (₹)" value={createAmount} onChange={(e)=>setCreateAmount(e.target.value)} required 
                className="p-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-900 font-medium text-sm flex-1" 
              />
              <input 
                type="number" min="1" max="28" placeholder="Day (1-28)" value={createDate} onChange={(e)=>setCreateDate(e.target.value)} required 
                className="p-3 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-900 font-medium text-sm w-full sm:w-32" 
              />
            </div>
            <button type="submit" className="w-full py-3 bg-blue-900 text-white font-bold rounded-xl hover:bg-blue-800 shadow-md">
              Create Investment
            </button>
          </div>
        </form>
      </div>

      {/* BOTTOM SECTION: User's Active SIPs Table */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-50">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
           <Target size={20} className="text-blue-900"/> Your Active SIPs
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="pb-4 font-semibold pl-2">SIP ID</th>
                <th className="pb-4 font-semibold">Fund Name</th>
                <th className="pb-4 font-semibold">Installment Amount</th>
                <th className="pb-4 font-semibold">Execution Day</th>
                <th className="pb-4 font-semibold">Status</th>
                <th className="pb-4 font-semibold text-right pr-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {sips.length === 0 ? (
                <tr><td colSpan="6" className="py-6 text-gray-400 text-sm italic pl-2">No SIPs found. Start by creating one above!</td></tr>
              ) : (
                sips.map((sip) => (
                  <tr key={sip.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-4 pl-2 font-bold text-gray-900">#{sip.id}</td>
                    <td className="py-4 text-gray-800 font-medium text-sm">{sip.fund_name}</td>
                    <td className="py-4 font-bold text-blue-900 text-sm">₹{Number(sip.amount).toLocaleString()}</td>
                    <td className="py-4 text-gray-600 text-sm">Day {sip.execution_date}</td>
                    <td className="py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-900 rounded-full text-[10px] font-bold uppercase tracking-wider">{sip.status || 'ACTIVE'}</span>
                    </td>
                    <td className="py-4 text-right pr-4">
                      {/* NEW PROCESS BUTTON IN THE TABLE */}
                      <button 
                        onClick={() => handleProcessSip(sip.id)}
                        className="px-4 py-2 bg-orange-50 text-orange-600 hover:bg-orange-100 hover:text-orange-800 font-bold rounded-lg text-xs transition-colors flex items-center gap-1 ml-auto shadow-sm"
                      >
                        <PlayCircle size={14} /> Process
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
