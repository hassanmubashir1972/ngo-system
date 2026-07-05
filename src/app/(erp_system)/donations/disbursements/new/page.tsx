// File Path: src/app/(erp_system)/donations/disbursements/new/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ChevronLeft, Send, CheckSquare, Square, CreditCard, Banknote, Calendar, Filter, X
} from 'lucide-react';

export default function NewDisbursementPage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Form State
  const [batchDate, setBatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [referenceNo, setReferenceNo] = useState('');
  
  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filters State
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDonor, setFilterDonor] = useState('');
  const [filterDonee, setFilterDonee] = useState('');

  useEffect(() => {
    fetchPendingSchedules();
  }, []);

  const fetchPendingSchedules = async () => {
    try {
      const timestamp = new Date().getTime();
      const res = await fetch(`/api/donations/disbursements?t=${timestamp}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const filteredData = data.filter((s: any) => s.donationDetail?.donee);
        setSchedules(filteredData);
      }
    } catch (error) {
      console.error("Error fetching schedules:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSchedules = schedules.filter(sch => {
    let match = true;
    if (filterMonth && sch.targetMonth !== Number(filterMonth)) match = false;
    if (filterYear && sch.targetYear !== Number(filterYear)) match = false;
    if (filterCategory && sch.donationDetail?.category !== filterCategory) match = false;
    if (filterDonor && sch.donation?.donorId !== filterDonor) match = false;
    if (filterDonee && sch.donationDetail?.doneeId !== filterDonee) match = false;
    return match;
  });

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  };

  const selectAll = () => {
    const visibleIds = filteredSchedules.map(s => s.id);
    const allVisibleSelected = visibleIds.every(id => selectedIds.has(id));

    const newSelection = new Set(selectedIds);
    if (allVisibleSelected && visibleIds.length > 0) {
      visibleIds.forEach(id => newSelection.delete(id));
    } else {
      visibleIds.forEach(id => newSelection.add(id));
    }
    setSelectedIds(newSelection);
  };

  const clearFilters = () => {
    setFilterMonth('');
    setFilterYear('');
    setFilterCategory('');
    setFilterDonor('');
    setFilterDonee('');
  };

  const uniqueMonths = Array.from(new Set(schedules.map(s => s.targetMonth))).sort((a,b)=>a-b);
  const uniqueYears = Array.from(new Set(schedules.map(s => s.targetYear))).sort((a,b)=>a-b);
  const uniqueCategories = Array.from(new Set(schedules.map(s => s.donationDetail?.category || 'GENERAL')));
  
  const uniqueDonorsMap = new Map();
  const uniqueDoneesMap = new Map();
  
  schedules.forEach(s => {
    if (s.donation?.donor) uniqueDonorsMap.set(s.donation.donor.id, s.donation.donor.name);
    if (s.donationDetail?.donee) uniqueDoneesMap.set(s.donationDetail.donee.id, s.donationDetail.donee.name);
  });
  
  const uniqueDonors = Array.from(uniqueDonorsMap.entries());
  const uniqueDonees = Array.from(uniqueDoneesMap.entries());

  const totalSelectedAmount = schedules
    .filter(s => selectedIds.has(s.id))
    .reduce((sum, s) => sum + Number(s.amount), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.size === 0) {
      setMessage('❌ براہ کرم ادائیگی کے لیے کم از کم ایک شیڈول منتخب کریں۔');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const payload = {
        date: batchDate,
        paymentMethod,
        referenceNo,
        selectedScheduleIds: Array.from(selectedIds)
      };

      const res = await fetch('/api/donations/disbursements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        window.location.href = '/donations/disbursements'; 
      } else {
        setMessage(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('❌ سرور کنکشن ایرر۔');
    } finally {
      setSubmitting(false);
    }
  };

  const getMonthName = (m: number) => new Date(0, m - 1).toLocaleString('en', { month: 'short' });

  return (
    <div className="space-y-6" dir="ltr">
      {/* Top Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <Link href="/donations/disbursements" className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
            <ChevronLeft size={24} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Send className="text-blue-600" /> New Disbursement Batch
            </h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">Select pending schedules to process bulk payments</p>
          </div>
        </div>
      </div>

      {message && <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-600 font-bold text-sm">{message}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. Batch Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Disbursement Date *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input type="date" required value={batchDate} onChange={e => setBatchDate(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Payment Method *</label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50">
                <option value="BANK_TRANSFER">Bank Transfer (Bulk)</option>
                <option value="CASH">Cash Distribution</option>
                <option value="CHEQUE">Cheques</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Bank Ref / Notes</label>
            <input type="text" value={referenceNo} onChange={e => setReferenceNo(e.target.value)} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50" placeholder="e.g. Faysal Bank Batch 01" />
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-700 flex items-center gap-2"><Filter size={16} className="text-slate-400" /> Filter Schedules</h3>
            <button type="button" onClick={clearFilters} className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 bg-red-50 px-2 py-1 rounded-md transition-colors">
              <X size={12} /> Clear Filters
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <select value={filterYear} onChange={e=>setFilterYear(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-50">
              <option value="">All Years</option>
              {uniqueYears.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select value={filterMonth} onChange={e=>setFilterMonth(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-50">
              <option value="">All Months</option>
              {uniqueMonths.map(m => <option key={m} value={m}>{getMonthName(m)}</option>)}
            </select>
            <select value={filterCategory} onChange={e=>setFilterCategory(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-50">
              <option value="">All Categories</option>
              {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filterDonor} onChange={e=>setFilterDonor(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-50">
              <option value="">All Donors</option>
              {uniqueDonors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
            <select value={filterDonee} onChange={e=>setFilterDonee(e.target.value)} className="w-full p-2 border border-slate-200 rounded-lg text-xs bg-slate-50">
              <option value="">All Donees</option>
              {uniqueDonees.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
        </div>

        {/* Pending Schedules Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
            <h2 className="font-bold text-slate-700 flex items-center gap-2">
              <Banknote size={18} className="text-emerald-600" /> Pending Installments
            </h2>
            <div className="text-sm font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
              Showing {filteredSchedules.length} | Selected: {selectedIds.size}
            </div>
          </div>

          <div className="overflow-x-auto max-h-[400px]">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-white text-slate-500 uppercase text-xs sticky top-0 shadow-sm z-10">
                <tr>
                  <th className="p-4 w-10 text-center cursor-pointer hover:bg-slate-50" onClick={selectAll}>
                    {filteredSchedules.length > 0 && filteredSchedules.every(s => selectedIds.has(s.id)) ? (
                      <CheckSquare className="mx-auto text-blue-600" size={18} />
                    ) : (
                      <Square className="mx-auto text-slate-300" size={18} />
                    )}
                  </th>
                  <th className="p-4">Period (مہینہ)</th>
                  <th className="p-4">Donee (مستحق)</th>
                  <th className="p-4">Donor (عطیہ دہندہ)</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-right">Amount (رقم)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="p-12 text-center text-slate-400 font-medium">Searching pending schedules...</td></tr>
                ) : filteredSchedules.length === 0 ? (
                  <tr><td colSpan={6} className="p-12 text-center text-slate-400 font-medium">🎉 Great! No pending payments found matching your filters.</td></tr>
                ) : (
                  filteredSchedules.map((sch) => {
                    const isSelected = selectedIds.has(sch.id);
                    const doneeName = sch.donationDetail?.donee?.name || 'Unknown';
                    const donorName = sch.donation?.donor?.name || 'Unknown';
                    
                    return (
                      <tr 
                        key={sch.id} 
                        onClick={() => toggleSelection(sch.id)}
                        className={`transition-colors cursor-pointer ${isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}
                      >
                        <td className="p-4 text-center">
                          {isSelected ? <CheckSquare className="mx-auto text-blue-600" size={18} /> : <Square className="mx-auto text-slate-300" size={18} />}
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold border border-slate-200">
                            {getMonthName(sch.targetMonth)} {sch.targetYear}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-800">{doneeName}</td>
                        <td className="p-4 text-slate-600 font-medium">{donorName}</td>
                        <td className="p-4">
                          <span className="text-[10px] uppercase font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full border border-purple-200">
                            {sch.donationDetail?.category || 'GENERAL'}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-emerald-600 text-base">
                          {Number(sch.amount).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Totals & Submit */}
        <div className="bg-slate-800 rounded-2xl shadow-lg border border-slate-700 p-6 flex flex-col md:flex-row items-center justify-between text-white">
          <div className="mb-4 md:mb-0 text-center md:text-left">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Selected Amount</p>
            <p className="text-3xl font-extrabold font-mono text-emerald-400">
              Rs. {totalSelectedAmount.toLocaleString()}
            </p>
          </div>
          <button 
            type="submit" 
            disabled={submitting || selectedIds.size === 0} 
            className={`px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md ${selectedIds.size === 0 ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-lg hover:-translate-y-0.5'}`}
          >
            {submitting ? 'Processing...' : <><Send size={18} /> Process Batch Payment</>}
          </button>
        </div>

      </form>
    </div>
  );
}