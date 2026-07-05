import { Send, Calendar, CreditCard } from 'lucide-react';
import type { DisbursementBatch } from './types';

interface Props {
  batch: DisbursementBatch;
}

export default function BatchSummaryCards({ batch }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Send size={20} /></div>
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase">Batch No.</p>
          <p className="text-lg font-mono font-extrabold text-slate-800">{batch.batchNo}</p>
        </div>
      </div>
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><Calendar size={20} /></div>
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase">Date</p>
          <p className="text-lg font-bold text-slate-800">{new Date(batch.disbursementDate).toLocaleDateString()}</p>
        </div>
      </div>
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-start gap-4">
        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><CreditCard size={20} /></div>
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase">Method</p>
          <p className="text-lg font-bold text-slate-800">{batch.paymentMethod}</p>
        </div>
      </div>
      <div className="bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-700 flex items-start gap-4 text-white">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase">Total Disbursed</p>
          <p className="text-2xl font-mono font-extrabold text-emerald-400">
            Rs. {Number(batch.totalAmount).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
