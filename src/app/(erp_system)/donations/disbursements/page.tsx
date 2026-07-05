// File Path: src/app/(erp_system)/donations/disbursements/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ChevronLeft, PlusCircle, Send, Search, RefreshCw, Eye, Users
} from 'lucide-react';

import type { DisbursementBatch } from './[id]/components/types';

export default function DisbursementsPage() {
  const [batches, setBatches] = useState<DisbursementBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchBatches = async () => {
    setLoading(true);
    setError('');
    try {
      const timestamp = new Date().getTime();
      const res = await fetch(`/api/donations/disbursements/batches?t=${timestamp}`, { cache: 'no-store' });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error((errData as { error?: string }).error || `API returned ${res.status}`);
      }
      const data = await res.json();
      setBatches(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load data';
      setError(message);
      console.error("Error fetching batches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const filteredBatches = batches.filter(b => 
    b.batchNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase())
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
              <Send className="text-blue-600" size={28} /> Disbursements
            </h1>
            <p className="text-slate-500 font-medium mt-1 text-sm">
              اکٹھی ادائیگیوں کا ریکارڈ (Batches)
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search batch no..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <button onClick={fetchBatches} className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer" title="Refresh">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link href="/donations/disbursements/new" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 transition-all shadow-sm">
            <PlusCircle size={18} /> Process New Batch
          </Link>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold border-b border-slate-200">
              <tr>
                <th className="p-4 w-40">Batch No</th>
                <th className="p-4 w-32">Date</th>
                <th className="p-4 w-32">Payment Method</th>
                <th className="p-4 w-32 text-center">Donees Paid</th>
                <th className="p-4 w-32 text-right">Total Amount (Rs)</th>
                <th className="p-4 w-28 text-center">Status</th>
                <th className="p-4 w-20 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr><td colSpan={7} className="p-12 text-center text-slate-400 font-medium">Loading disbursements...</td></tr>
              ) : error ? (
                <tr><td colSpan={7} className="p-12 text-center">
                  <div className="text-red-500 font-medium mb-1">{error}</div>
                  <button onClick={fetchBatches} className="text-blue-600 text-sm underline hover:no-underline">Try again</button>
                </td></tr>
              ) : filteredBatches.length === 0 ? (
                <tr><td colSpan={7} className="p-12 text-center text-slate-400 font-medium">No disbursements found.</td></tr>
              ) : (
                filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                        {batch.batchNo}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-slate-600">
                      {new Date(batch.disbursementDate).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                        {batch.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-xs font-bold text-blue-600 flex items-center justify-center gap-1">
                        <Users size={14} /> {batch._count?.lines || 0}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-emerald-600 text-base">
                      {Number(batch.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-[10px] uppercase font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                        {batch.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <Link href={`/donations/disbursements/${batch.id}`} className="inline-block p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer" title="View Details">
                        <Eye size={18} />
                      </Link>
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