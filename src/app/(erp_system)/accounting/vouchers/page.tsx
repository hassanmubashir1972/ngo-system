'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/accounting/vouchers')
      .then(res => res.json())
      .then(data => {
        setVouchers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching vouchers:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 text-left" dir="ltr">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Journal Entries <span className="text-lg font-normal text-slate-500">(واؤچرز)</span>
          </h1>
          <p className="text-sm text-slate-500">Manage all accounting vouchers and distributions</p>
        </div>
        <Link href="/vouchers/new" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded-lg shadow transition-colors">
          + Create New Voucher
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold border-b border-slate-200">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Voucher No.</th>
                <th className="p-4">Reference / Description</th>
                <th className="p-4">Type</th>
                <th className="p-4 text-right">Total Amount (Rs)</th>
                <th className="p-4">Created By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">Loading Vouchers...</td></tr>
              ) : vouchers.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">No vouchers found. Click 'Create New Voucher' to add one.</td></tr>
              ) : (
                vouchers.map(v => (
                  <tr key={v.id} className="hover:bg-slate-50 transition-colors cursor-pointer">
                    <td className="p-4 font-medium">{new Date(v.date).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-700 font-mono px-2 py-1 rounded border border-slate-200">{v.entryNo}</span>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{v.description}</div>
                      {v.reference && <div className="text-xs text-slate-400">Ref: {v.reference}</div>}
                    </td>
                    <td className="p-4">
                      <span className="bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full text-xs font-medium border border-indigo-100">
                        {v.entryType}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-slate-800">
                      {parseFloat(v.totalDebit).toLocaleString()}
                    </td>
                    <td className="p-4 text-xs text-slate-500">{v.createdBy?.name || 'System'}</td>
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