// File Path: src/app/(erp_system)/donations/receipts/[id]/page.tsx

'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { 
  ChevronLeft, Printer, User, Calendar, CreditCard, 
  Edit2, Save, X, FileText, LayoutList
} from 'lucide-react';

export default function ReceiptDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;
  
  const [receipt, setReceipt] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Editing State
  const [editingDetailId, setEditingDetailId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ category: '', amount: '' });
  const [isSaving, setIsSaving] = useState(false);

  const fetchDetails = async () => {
    if (!id) return;
    try {
      const timestamp = new Date().getTime();
      const res = await fetch(`/api/donations/receipts/${id}?t=${timestamp}`);
      if (res.ok) {
        const data = await res.json();
        setReceipt(data);
      } else {
        const errData = await res.json();
        setErrorMsg(errData.error || 'سرور سے ڈیٹا نہیں ملا');
      }
    } catch (error) {
      setErrorMsg('سرور کنکشن کا مسئلہ ہے');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    
    // ✨ Tree Structure کے مطابق کمپنیز کا درست API لنک ✨
    fetch('/api/setup/companies').then(r => r.ok ? r.json() : []).then(data => {
      if(Array.isArray(data) && data.length > 0) {
        setCompanies(data);
        setSelectedCompanyId(data[0].id); // Select first company by default
      }
    });
  }, [id]);

  const handleEditClick = (detail: any) => {
    setEditingDetailId(detail.id);
    setEditForm({ category: detail.category, amount: detail.amount });
  };

  const handleSaveLine = async () => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/donations/receipts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_DETAIL_LINE', detailId: editingDetailId, ...editForm })
      });
      if (res.ok) {
        setEditingDetailId(null);
        fetchDetails(); 
      } else {
        alert("تبدیلی محفوظ کرنے میں مسئلہ پیش آیا");
      }
    } catch (error) {
      alert("سرور ایرر");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-slate-500">Loading Details...</div>;
  if (errorMsg || !receipt) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{errorMsg}</div>;

  const voucher = receipt.journalEntries && receipt.journalEntries.length > 0 ? receipt.journalEntries[0] : null;
  const printCompany = companies.find(c => c.id === selectedCompanyId) || companies[0];

  return (
    <div dir="ltr">
      {/* ✨ SCREEN UI (Hidden during print) ✨ */}
      <div className="space-y-6 print:hidden">
        {/* Top Header */}
        <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-4">
          <div className="flex items-center gap-4">
            <Link href="/donations/receipts" className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
              <ChevronLeft size={24} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <FileText className="text-emerald-600" size={24} /> Receipt Details
              </h1>
              <p className="text-sm text-slate-500 mt-1 font-medium">عطیہ کی رسید اور واؤچر کی تفصیل</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {voucher && (
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg font-bold border border-emerald-200 shadow-sm">
                <FileText size={18} /> Voucher: {voucher.entryNo}
              </div>
            )}
            
            {/* ✨ Company Selection for Print ✨ */}
            <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden">
              <span className="bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 border-r border-slate-300">Print Header:</span>
              <select 
                value={selectedCompanyId} 
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                className="px-3 py-2 text-sm bg-white outline-none font-bold text-slate-700 cursor-pointer"
              >
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                {companies.length === 0 && <option value="">No Company Found</option>}
              </select>
            </div>

            <button onClick={() => window.print()} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-bold transition-colors shadow-sm">
              <Printer size={18} /> Print Receipt
            </button>
          </div>
        </div>

        {/* Master Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><User size={20}/></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Donor Name</p>
              <p className="text-lg font-extrabold text-slate-800">{receipt.donor?.name}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><Calendar size={20}/></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Date</p>
              <p className="text-lg font-bold text-slate-800">{new Date(receipt.receivedDate).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><CreditCard size={20}/></div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Method</p>
              <p className="text-lg font-bold text-slate-800">{receipt.paymentMethod}</p>
            </div>
          </div>
          <div className="bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-700 flex items-start gap-4 text-white">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Total Receipt Amount</p>
              <p className="text-2xl font-mono font-extrabold text-emerald-400">Rs. {Number(receipt.totalAmount).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Detail Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
            <h2 className="font-bold text-slate-700 flex items-center gap-2">
              <LayoutList size={18} className="text-emerald-600" /> Allocation Breakdown (پروگرامز کی تفصیل)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-white text-slate-500 uppercase text-[11px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4 w-12 text-center">#</th>
                  <th className="p-4 w-64">Specific Donee</th>
                  <th className="p-4">Category (Fund)</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4 w-40 text-right">Amount (Rs)</th>
                  <th className="p-4 w-24 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {receipt.details?.map((detail: any, index: number) => {
                  const isEditing = editingDetailId === detail.id;
                  
                  return (
                    <tr key={detail.id} className={isEditing ? "bg-yellow-50/30" : "hover:bg-slate-50"}>
                      <td className="p-4 text-center text-slate-400 font-bold">{index + 1}</td>
                      <td className="p-4 font-bold text-slate-800">{detail.donee?.name || 'General Pool'}</td>
                      
                      <td className="p-4">
                        {isEditing ? (
                          <select 
                            value={editForm.category} 
                            onChange={e => setEditForm({...editForm, category: e.target.value})}
                            className="w-full p-2 border border-slate-300 rounded-md text-xs bg-white"
                          >
                            <option value="GENERAL">General Fund</option>
                            <option value="EDUCATION">Education</option>
                            <option value="MEDICAL">Medical</option>
                            <option value="MAAN_GHAR">Maan Ghar</option>
                            <option value="MARRIAGE">Marriage Support</option>
                          </select>
                        ) : (
                          <span className="text-[10px] uppercase font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full border border-purple-200">
                            {detail.category}
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-xs font-medium text-slate-600">
                        {detail.periodMonths} Months
                      </td>

                      <td className="p-4 text-right font-mono font-bold text-slate-800 text-base">
                        {isEditing ? (
                          <input 
                            type="number" 
                            value={editForm.amount} 
                            onChange={e => setEditForm({...editForm, amount: e.target.value})}
                            className="w-28 p-2 border border-slate-300 rounded-md text-sm text-right bg-white"
                          />
                        ) : (
                          Number(detail.amount).toLocaleString()
                        )}
                      </td>

                      <td className="p-4 text-center">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={handleSaveLine} disabled={isSaving} className="text-emerald-600 hover:bg-emerald-100 p-1.5 rounded-md transition-colors"><Save size={16}/></button>
                            <button onClick={() => setEditingDetailId(null)} className="text-red-500 hover:bg-red-100 p-1.5 rounded-md transition-colors"><X size={16}/></button>
                          </div>
                        ) : (
                          <button onClick={() => handleEditClick(detail)} className="text-blue-600 hover:bg-blue-100 p-1.5 rounded-md transition-colors" title="Edit Allocation">
                            <Edit2 size={16}/>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ✨ PRINT UI (Hidden on screen, visible only when printing) ✨ */}
      <div className="hidden print:block w-full bg-white text-black p-4">
        {/* Company Header */}
        <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
          <h1 className="text-3xl font-extrabold uppercase tracking-wide">{printCompany?.name || 'NGO Foundation'}</h1>
          <p className="text-sm font-medium mt-1">{printCompany?.address || 'Head Office'}</p>
          <p className="text-sm font-medium">Phone: {printCompany?.phone || '-'} | Email: {printCompany?.email || '-'}</p>
        </div>

        {/* Receipt Title */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold uppercase underline underline-offset-4">
            {receipt.paymentMethod === 'CASH' ? 'Cash Receipt Voucher (CRV)' : 'Bank Receipt Voucher (BRV)'}
          </h2>
        </div>

        {/* Master Details */}
        <div className="flex justify-between mb-8 text-sm">
          <div>
            <p><strong>Receipt No:</strong> {receipt.donationNo}</p>
            <p><strong>Voucher No:</strong> {voucher?.entryNo || '-'}</p>
            <p><strong>Date:</strong> {new Date(receipt.receivedDate).toLocaleDateString()}</p>
          </div>
          <div className="text-right">
            <p><strong>Donor:</strong> {receipt.donor?.name}</p>
            <p><strong>Payment Method:</strong> {receipt.paymentMethod}</p>
            <p><strong>Ref/Notes:</strong> {receipt.referenceNo || 'N/A'}</p>
          </div>
        </div>

        {/* Allocation Table */}
        <table className="w-full text-left text-sm border-collapse border border-slate-400 mb-8">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 p-2 text-center w-10">#</th>
              <th className="border border-slate-400 p-2">Category (Fund)</th>
              <th className="border border-slate-400 p-2">Allocated To (Donee)</th>
              <th className="border border-slate-400 p-2 text-right">Amount (Rs)</th>
            </tr>
          </thead>
          <tbody>
            {receipt.details?.map((detail: any, i: number) => (
              <tr key={i}>
                <td className="border border-slate-400 p-2 text-center">{i + 1}</td>
                <td className="border border-slate-400 p-2 uppercase">{detail.category}</td>
                <td className="border border-slate-400 p-2">{detail.donee?.name || 'General Pool'}</td>
                <td className="border border-slate-400 p-2 text-right font-bold">
                  {Number(detail.amount).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100">
              <td colSpan={3} className="border border-slate-400 p-2 text-right font-bold uppercase">Total Received Amount</td>
              <td className="border border-slate-400 p-2 text-right font-bold text-lg">
                Rs. {Number(receipt.totalAmount).toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* Signatures */}
        <div className="flex justify-between mt-24 text-sm font-bold text-center">
          <div className="w-48 border-t border-black pt-2">Prepared By</div>
          <div className="w-48 border-t border-black pt-2">Checked By</div>
          <div className="w-48 border-t border-black pt-2">Authorized Signatory</div>
        </div>
      </div>
    </div>
  );
}