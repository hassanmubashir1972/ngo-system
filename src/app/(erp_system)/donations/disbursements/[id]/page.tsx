'use client';

import { useState, useEffect, use, useRef } from 'react';
import Link from 'next/link';
import {
  ChevronLeft, Send, Printer, FileText
} from 'lucide-react';
import BatchSummaryCards from './components/BatchSummaryCards';
import DisbursementTable from './components/DisbursementTable';
import PrintVoucher from './components/PrintVoucher';
import ErrorBoundary from './components/ErrorBoundary';
import { useBatchDetail, useUpdateLine } from './hooks/useBatchDetail';
import type {
  DisbursementLine, EditFormState,
} from './components/types';

// ── Skeleton component that matches the page layout ──

function DetailsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-200 rounded-lg" />
          <div className="space-y-2">
            <div className="w-56 h-6 bg-slate-200 rounded" />
            <div className="w-40 h-3 bg-slate-200 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-44 h-10 bg-slate-200 rounded-lg" />
          <div className="w-36 h-10 bg-slate-200 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
            <div className="w-12 h-12 bg-slate-200 rounded-lg" />
            <div className="space-y-2 flex-1">
              <div className="w-16 h-3 bg-slate-200 rounded" />
              <div className="w-32 h-5 bg-slate-200 rounded" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
          <div className="w-40 h-4 bg-slate-200 rounded" />
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex gap-4">
              <div className="w-8 h-5 bg-slate-200 rounded" />
              <div className="flex-1 h-5 bg-slate-200 rounded" />
              <div className="flex-1 h-5 bg-slate-200 rounded" />
              <div className="w-20 h-5 bg-slate-200 rounded" />
              <div className="w-24 h-5 bg-slate-200 rounded" />
              <div className="w-16 h-5 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DisbursementDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;

  const { batch, donees, companies, isLoading, error, refetch } = useBatchDetail(id);
  const updateLine = useUpdateLine();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<EditFormState>({ doneeId: '', amount: '' });
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  const originalFormRef = useRef<EditFormState>({ doneeId: '', amount: '' });
  const hasUnsavedChanges = editingLineId !== null && (
    editForm.doneeId !== originalFormRef.current.doneeId ||
    editForm.amount !== originalFormRef.current.amount
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (companies.length > 0 && !selectedCompanyId) {
      setSelectedCompanyId(companies[0].id);
    }
  }, [companies, selectedCompanyId]);

  const handleEditClick = (line: DisbursementLine) => {
    const values = { doneeId: line.doneeId || '', amount: String(line.amount) };
    originalFormRef.current = values;
    setEditForm(values);
    setEditingLineId(line.id);
  };

  const handleFieldChange = (field: keyof EditFormState, value: string) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleCancelEdit = () => {
    const changed = editForm.doneeId !== originalFormRef.current.doneeId ||
      editForm.amount !== originalFormRef.current.amount;
    if (changed) {
      const confirmed = window.confirm('Unsaved changes will be lost. Are you sure you want to cancel?');
      if (!confirmed) return;
    }
    setEditingLineId(null);
  };

  const handleSaveLine = () => {
    if (!batch || !editingLineId) return;

    updateLine.mutate({
      id,
      lineId: editingLineId,
      doneeId: editForm.doneeId,
      amount: editForm.amount,
      version: batch.version,
    });

    // Close edit row immediately — optimistic update makes it feel instant
    setJustSavedId(editingLineId);
    setTimeout(() => setJustSavedId(null), 2000);
    setEditingLineId(null);
  };

  if (isLoading) return <DetailsSkeleton />;
  if (error || !batch) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;

  const voucher = batch.journalEntries?.[0] ?? null;
  const printCompany = companies.find(c => c.id === selectedCompanyId) || companies[0];

  return (
    <ErrorBoundary>
      <div dir="ltr">
        {/* ── Screen Content ── */}
        <div className="space-y-6 print:hidden">
          {/* Header */}
          <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-4">
            <div className="flex items-center gap-4">
              <Link href="/donations/disbursements" className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
                <ChevronLeft size={24} />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <Send className="text-blue-600" size={24} /> Disbursement Details
                </h1>
                <p className="text-sm text-slate-500 mt-1 font-medium">اکٹھی ادائیگی اور واؤچر کی تفصیل</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {voucher && (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg font-bold border border-emerald-200 shadow-sm">
                  <FileText size={18} /> Auto Voucher: {voucher.entryNo}
                </div>
              )}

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
                <Printer size={18} /> Print Voucher
              </button>
            </div>
          </div>

          <BatchSummaryCards batch={batch} />
          <DisbursementTable
            batch={batch}
            donees={donees}
            editState={{
              editingLineId,
              editForm,
              justSavedId,
              onEditClick: handleEditClick,
              onFieldChange: handleFieldChange,
              onSave: handleSaveLine,
              onCancel: handleCancelEdit,
            }}
          />
        </div>

        <PrintVoucher batch={batch} company={printCompany} />
      </div>
    </ErrorBoundary>
  );
}
