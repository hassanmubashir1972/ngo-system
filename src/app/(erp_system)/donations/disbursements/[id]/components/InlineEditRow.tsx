'use client';

import { Save, X } from 'lucide-react';
import type { DoneeOption, EditFormState } from './types';

interface Props {
  editForm: EditFormState;
  donees: DoneeOption[];
  onFieldChange: (field: keyof EditFormState, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export default function InlineEditRow({ editForm, donees, onFieldChange, onSave, onCancel }: Props) {
  return (
    <>
      <td className="p-4 font-bold text-slate-800">
        <select
          value={editForm.doneeId}
          onChange={e => onFieldChange('doneeId', e.target.value)}
          className="w-full p-2 border border-slate-300 rounded-md text-xs bg-white"
        >
          <option value="">-- General --</option>
          {donees.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </td>
      <td className="p-4 text-xs" />
      <td className="p-4 text-center" />
      <td className="p-4 text-right font-mono font-bold text-slate-800 text-base">
        <input
          type="number"
          value={editForm.amount}
          onChange={e => onFieldChange('amount', e.target.value)}
          className="w-28 p-2 border border-slate-300 rounded-md text-sm text-right bg-white"
        />
      </td>
      <td className="p-4 text-center">
        <div className="flex justify-center gap-2">
          <button
            onClick={onSave}
            className="text-white bg-emerald-600 hover:bg-emerald-700 p-1.5 rounded-md transition-colors"
          >
            <Save size={16} />
          </button>
          <button onClick={onCancel} className="text-red-500 hover:bg-red-100 p-1.5 rounded-md">
            <X size={16} />
          </button>
        </div>
      </td>
    </>
  );
}
