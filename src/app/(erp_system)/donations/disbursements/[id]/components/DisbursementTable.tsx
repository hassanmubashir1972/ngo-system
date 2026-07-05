'use client';

import { User, CheckCircle, Edit2 } from 'lucide-react';
import InlineEditRow from './InlineEditRow';
import type { DisbursementBatch, DisbursementLine, DoneeOption, DonationSchedule, EditState } from './types';

interface Props {
  batch: DisbursementBatch;
  donees: DoneeOption[];
  editState: EditState;
}

export default function DisbursementTable({
  batch, donees, editState: {
    editingLineId, editForm, justSavedId,
    onEditClick, onFieldChange, onSave, onCancel,
  },
}: Props) {
  const hasLines = batch.lines && batch.lines.length > 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
        <h2 className="font-bold text-slate-700 flex items-center gap-2">
          <User size={18} className="text-blue-600" /> Beneficiaries Paid
        </h2>
      </div>

      {!hasLines ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <User size={48} className="mb-3 text-slate-300" />
          <p className="text-lg font-bold">No beneficiaries in this batch</p>
          <p className="text-sm mt-1">اس بیچ میں کوئی مستحق شامل نہیں ہے</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white text-slate-500 uppercase text-[11px] tracking-wider border-b border-slate-100">
              <tr>
                <th className="p-4 w-12 text-center">#</th>
                <th className="p-4 w-64">Donee Name (مستحق)</th>
                <th className="p-4">Schedule Details</th>
                <th className="p-4 w-32 text-center">Status</th>
                <th className="p-4 w-40 text-right">Amount (Rs)</th>
                <th className="p-4 w-24 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {batch.lines?.map((line: DisbursementLine, index: number) => {
                const isEditing = editingLineId === line.id;
                const isJustSaved = justSavedId === line.id;
                return (
                  <tr key={line.id} className={isEditing ? "bg-yellow-50/30" : isJustSaved ? "bg-emerald-50/50" : "hover:bg-slate-50"}>
                    <td className="p-4 text-center text-slate-400 font-bold">{index + 1}</td>
                    {isEditing ? (
                      <InlineEditRow
                        editForm={editForm}
                        donees={donees}
                        onFieldChange={onFieldChange}
                        onSave={onSave}
                        onCancel={onCancel}
                      />
                    ) : (
                      <>
                        <td className="p-4 font-bold text-slate-800">
                          <div className="flex items-center gap-2">
                            {isJustSaved && <CheckCircle size={14} className="text-emerald-500" />}
                            {line.donee?.name || 'Unknown'}
                          </div>
                        </td>
                        <td className="p-4 text-xs space-y-2">
                          {line.donationSchedules?.map((sch: DonationSchedule) => (
                            <div key={sch.id} className="flex gap-2 bg-slate-50 p-2 rounded-md border border-slate-100">
                              <span className="font-semibold text-slate-700">{sch.donation?.donor?.name || 'General Donor'}</span>
                              <span className="text-slate-300">|</span>
                              <span className="text-[9px] font-bold uppercase text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded">{sch.donationDetail?.category}</span>
                            </div>
                          ))}
                        </td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
                            <CheckCircle size={12} /> {line.status}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-slate-800 text-base">
                          {Number(line.amount).toLocaleString()}
                        </td>
                        <td className="p-4 text-center">
                          <button onClick={() => onEditClick(line)} className="text-blue-600 hover:bg-blue-100 p-1.5 rounded-md">
                            <Edit2 size={16} />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
