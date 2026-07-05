// File Path: src/app/(erp_system)/donations/receipts/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ChevronLeft, PlusCircle, FileText, Search, RefreshCw, Eye, Edit
} from 'lucide-react';

export default function DonationReceiptsPage() {
  const [receipts, setReceipts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const res = await fetch(`/api/donations/receipts?t=${timestamp}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setReceipts(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Error fetching receipts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, []);

  const filteredReceipts = receipts.filter(r => 
    r.donationNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.donor?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8" dir="ltr">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors shadow-sm cursor-pointer">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <FileText className="text-emerald-600" size={28} /> Donation Receipts
            </h1>
            <p className="text-slate-500 font-medium mt-1 text-sm">
              عطیات کی رسیدوں کا ریکارڈ
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search receipt or donor..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button onClick={fetchReceipts} className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer" title="Refresh">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link href="/donations/receipts/new" className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl flex items-center gap-2 transition-all shadow-sm">
            <PlusCircle size={18} /> New Receipt
          </Link>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold border-b border-slate-200">
              <tr>
                <th className="p-4 w-40">Receipt No</th>
                <th className="p-4 w-32">Date</th>
                <th className="p-4">Donor Name</th>
                <th className="p-4 w-32">Method</th>
                <th className="p-4 w-32 text-right">Amount (Rs)</th>
                <th className="p-4 w-28 text-center">Status</th>
                <th className="p-4 w-20 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr><td colSpan={7} className="p-12 text-center text-slate-400 font-medium">Loading receipts...</td></tr>
              ) : filteredReceipts.length === 0 ? (
                <tr><td colSpan={7} className="p-12 text-center text-slate-400 font-medium">No donation receipts found.</td></tr>
              ) : (
                filteredReceipts.map((receipt) => (
                  <tr key={receipt.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                        {receipt.donationNo}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-slate-600">
                      {new Date(receipt.receivedDate).toLocaleDateString()}
                    </td>
                    <td className="p-4 font-bold text-slate-800">
                      {receipt.donor?.name || 'Unknown Donor'}
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                        {receipt.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-emerald-600 text-base">
                      {Number(receipt.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        {receipt.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Link href={`/donations/receipts/${receipt.id}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer" title="View Details">
                          <Eye size={18} />
                        </Link>
                        <Link href={`/donations/receipts/${receipt.id}`} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer" title="Edit Receipt & Print">
                          <Edit size={18} />
                        </Link>
                      </div>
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