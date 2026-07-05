'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ChevronLeft, Save, Plus, Trash2, CalendarDays, 
  User, DollarSign, ListChecks, Settings2, Calculator
} from 'lucide-react';

export default function NewDonationReceipt() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Master Data States (Dropdowns)
  const [donors, setDonors] = useState<any[]>([]);
  const [donees, setDonees] = useState<any[]>([]);
  const [costCenters, setCostCenters] = useState<any[]>([]);

  // 1. MASTER STATE (رسید کی بنیادی معلومات)
  const [master, setMaster] = useState({
    donorId: '',
    receivedDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'CASH',
    referenceNo: '',
    totalAmount: 0,
  });

  // 2. DETAIL STATE (لائنز / پروگرامز)
  const [details, setDetails] = useState<any[]>([
    { id: 1, doneeId: '', category: 'GENERAL', costCenterId: '', amount: 0, periodMonths: 1, startingMonth: new Date().getMonth() + 1, startingYear: new Date().getFullYear() }
  ]);

  // 3. SCHEDULE STATE (شیڈول کی قسطیں)
  const [schedules, setSchedules] = useState<any[]>([]);
  const [isScheduleGenerated, setIsScheduleGenerated] = useState(false);

  // ڈراپ ڈاؤنز کے لیے ڈیٹا منگوانا
  useEffect(() => {
    Promise.all([
      fetch('/api/donations/donors').then(res => res.ok ? res.json() : []),
      fetch('/api/donations/donees').then(res => res.ok ? res.json() : []),
      fetch('/api/setup/cost-centers').then(res => res.ok ? res.json() : [])
    ]).then(([donorsData, doneesData, ccData]) => {
      setDonors(Array.isArray(donorsData) ? donorsData : []);
      setDonees(Array.isArray(doneesData) ? doneesData : []);
      setCostCenters(Array.isArray(ccData) ? ccData : []);
    });
  }, []);

  // ڈیٹیل لائنز کا انتظام
  const addDetailLine = () => {
    setDetails([...details, { 
      id: Date.now(), doneeId: '', category: 'GENERAL', costCenterId: '', 
      amount: 0, periodMonths: 1, startingMonth: new Date().getMonth() + 1, startingYear: new Date().getFullYear() 
    }]);
    setIsScheduleGenerated(false);
  };

  const removeDetailLine = (id: number) => {
    setDetails(details.filter(d => d.id !== id));
    setIsScheduleGenerated(false);
  };

  const updateDetail = (id: number, field: string, value: any) => {
    setDetails(details.map(d => d.id === id ? { ...d, [field]: value } : d));
    setIsScheduleGenerated(false);
  };

  // 🧮 آٹو شیڈول جنریٹر کی لاجک (The Magic Function)
  const generateSchedule = () => {
    let newSchedules: any[] = [];
    let calcTotalAmount = 0;

    details.forEach((detail, index) => {
      const amount = Number(detail.amount) || 0;
      calcTotalAmount += amount;

      const months = Number(detail.periodMonths) || 1;
      const startMonth = Number(detail.startingMonth);
      const startYear = Number(detail.startingYear);
      
      // برابر تقسیم
      const monthlyAmount = amount / months;

      for (let i = 0; i < months; i++) {
        let currentMonth = startMonth + i;
        let currentYear = startYear;

        // اگر مہینہ 12 سے آگے نکل جائے تو سال بڑھا دیں (مثلاً 13واں مہینہ = جنوری اگلا سال)
        while (currentMonth > 12) {
          currentMonth -= 12;
          currentYear += 1;
        }

        newSchedules.push({
          detailLineId: detail.id,
          lineIndex: index + 1,
          doneeId: detail.doneeId,
          category: detail.category,
          amount: monthlyAmount.toFixed(2), // 2 decimal places
          targetMonth: currentMonth,
          targetYear: currentYear
        });
      }
    });

    setSchedules(newSchedules);
    setMaster({ ...master, totalAmount: calcTotalAmount });
    setIsScheduleGenerated(true);
  };

  // ڈیٹا محفوظ کرنا (Submit)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isScheduleGenerated) {
      setMessage('❌ Please click "Generate & Preview Schedule" before saving.');
      return;
    }
    if (master.totalAmount <= 0) {
      setMessage('❌ Total amount must be greater than zero.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const payload = { master, details, schedules };
      const res = await fetch('/api/donations/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        window.location.href = '/donations/receipts'; // کامیابی پر لسٹ پر جائیں
      } else {
        setMessage(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('❌ Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  // Helper for month names
  const getMonthName = (m: number) => new Date(0, m - 1).toLocaleString('en', { month: 'short' });

  return (
    <div className="space-y-6" dir="ltr">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
            <ChevronLeft size={24} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              New Donation Receipt <span className="text-lg font-normal text-slate-500">(نئی رسید)</span>
            </h1>
          </div>
        </div>
      </div>

      {message && <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-600 font-bold text-sm">{message}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. MASTER SECTION */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 font-bold text-slate-700 flex items-center gap-2">
            <User size={18} className="text-emerald-600" /> Donor & Receipt Information
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Select Donor *</label>
              <select required value={master.donorId} onChange={e => setMaster({...master, donorId: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="">-- Select Registered Donor --</option>
                {donors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.mobileNo})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Receipt Date *</label>
              <input type="date" required value={master.receivedDate} onChange={e => setMaster({...master, receivedDate: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Payment Method *</label>
              <select value={master.paymentMethod} onChange={e => setMaster({...master, paymentMethod: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 bg-white">
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHEQUE">Cheque</option>
                <option value="ONLINE">Online / Card</option>
              </select>
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Reference / Cheque No / Notes</label>
              <input type="text" value={master.referenceNo} onChange={e => setMaster({...master, referenceNo: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" placeholder="Optional details..." />
            </div>
          </div>
        </div>

        {/* 2. DETAILS SECTION (Programs & Donees) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 font-bold text-slate-700 flex justify-between items-center">
            <span className="flex items-center gap-2"><ListChecks size={18} className="text-blue-600" /> Donation Breakdown (تفصیل)</span>
            <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg text-sm">
              Total: Rs. {master.totalAmount.toLocaleString()}
            </span>
          </div>
          
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                <tr>
                  <th className="p-4 w-48">Welfare Program / Cost Center</th>
                  <th className="p-4 w-48">Specific Donee (Optional)</th>
                  <th className="p-4 w-32">Total Amount</th>
                  <th className="p-4 w-24">Duration (Months)</th>
                  <th className="p-4 w-32">Start Month</th>
                  <th className="p-4 w-24">Start Year</th>
                  <th className="p-4 w-10 text-center">Act</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {details.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <select value={row.category} onChange={e => updateDetail(row.id, 'category', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white mb-1">
                        <option value="GENERAL">General Fund</option>
                        <option value="EDUCATION">Education</option>
                        <option value="MEDICAL">Medical</option>
                        <option value="MAAN_GHAR">Maan Ghar (Old Home)</option>
                        <option value="MARRIAGE">Marriage Support</option>
                      </select>
                      <select value={row.costCenterId} onChange={e => updateDetail(row.id, 'costCenterId', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                        <option value="">No Cost Center</option>
                        {costCenters.map(cc => <option key={cc.id} value={cc.id}>{cc.name}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <select value={row.doneeId} onChange={e => updateDetail(row.id, 'doneeId', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                        <option value="">Any (General Pool)</option>
                        {donees.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <input type="number" min="0" required value={row.amount} onChange={e => updateDetail(row.id, 'amount', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-right font-bold text-slate-700" placeholder="0.00" />
                    </td>
                    <td className="p-3">
                      <input type="number" min="1" max="60" required value={row.periodMonths} onChange={e => updateDetail(row.id, 'periodMonths', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-center" />
                    </td>
                    <td className="p-3">
                      <select value={row.startingMonth} onChange={e => updateDetail(row.id, 'startingMonth', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                        {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>{getMonthName(i+1)}</option>)}
                      </select>
                    </td>
                    <td className="p-3">
                      <input type="number" min="2024" required value={row.startingYear} onChange={e => updateDetail(row.id, 'startingYear', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-sm text-center" />
                    </td>
                    <td className="p-3 text-center">
                      <button type="button" onClick={() => removeDetailLine(row.id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={16}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <button type="button" onClick={addDetailLine} className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
              <Plus size={14} /> Add Another Program/Donee
            </button>
            <button type="button" onClick={generateSchedule} className="text-sm font-bold text-white bg-slate-800 hover:bg-slate-900 px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-all">
              <Calculator size={16} /> Generate & Preview Schedule
            </button>
          </div>
        </div>

        {/* 3. SUB-DETAILS (Auto Generated Schedule Preview) */}
        {isScheduleGenerated && schedules.length > 0 && (
          <div className="bg-indigo-50 rounded-2xl border border-indigo-100 overflow-hidden animate-in slide-in-from-top-4 duration-300">
            <div className="bg-indigo-100 border-b border-indigo-200 px-6 py-3 font-bold text-indigo-800 flex items-center gap-2">
              <CalendarDays size={18} /> Auto-Generated Disbursement Schedule
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {schedules.map((sch, i) => {
                  const doneeName = sch.doneeId ? donees.find(d => d.id === sch.doneeId)?.name : 'General Pool';
                  return (
                    <div key={i} className="bg-white p-3 rounded-xl border border-indigo-100 shadow-sm text-center relative">
                      <div className="absolute top-0 left-0 bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-br-lg rounded-tl-xl">L-{sch.lineIndex}</div>
                      <p className="text-xs font-bold text-indigo-900 mt-2">{getMonthName(sch.targetMonth)} {sch.targetYear}</p>
                      <p className="text-lg font-extrabold text-slate-800 my-1">Rs. {Number(sch.amount).toLocaleString()}</p>
                      <p className="text-[10px] text-slate-500 truncate px-1" title={doneeName}>{doneeName}</p>
                      <p className="text-[9px] font-bold text-indigo-400 bg-indigo-50 mx-2 rounded mt-1">{sch.category}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SUBMIT BUTTON */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={loading || !isScheduleGenerated} 
            className={`px-8 py-3.5 rounded-xl font-bold text-white shadow-md flex items-center gap-2 transition-all ${(!isScheduleGenerated) ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg'}`}
          >
            {loading ? 'Saving Receipt...' : <><Save size={18} /> Confirm & Save Receipt</>}
          </button>
        </div>

      </form>
    </div>
  );
}