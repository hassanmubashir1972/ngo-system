'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Plus, Trash2, Edit, Save, X, RefreshCw, ChevronLeft, ShieldAlert } from 'lucide-react';

interface District {
  id: string;
  code: string;
  name: string;
  provinceId?: string;
}

export default function DistrictsPage() {
  const [districts, setDistricts] = useState<District[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]); 
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  const [showForm, setShowForm] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [provinceId, setProvinceId] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setError('');
    try {
      const distRes = await fetch('/api/setup/districts');
      if (distRes.ok) {
        const text = await distRes.text();
        if (!text.startsWith('<')) setDistricts(JSON.parse(text));
      }

      const provRes = await fetch('/api/setup/provinces');
      if (provRes.ok) {
        const text = await provRes.text();
        if (!text.startsWith('<')) setProvinces(JSON.parse(text));
      }
    } catch (err) { setError('ڈیٹا لوڈ کرنے میں مسئلہ پیش آیا۔'); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    try {
      const res = await fetch('/api/setup/districts', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingId, code, name, provinceId }),
      });
      if (!res.ok) throw new Error('Failed');
      resetForm(); fetchData();
    } catch (err) { setError('ڈیٹا محفوظ کرنے میں مسئلہ پیش آیا۔'); }
  };

  const handleEdit = (item: District) => {
    setEditingId(item.id); setCode(item.code); setName(item.name); setProvinceId(item.provinceId || ''); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await fetch('/api/setup/districts', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      fetchData();
    } catch (err) { setError('حذف کرنے میں مسئلہ پیش آیا۔'); }
  };

  const resetForm = () => { setEditingId(null); setCode(''); setName(''); setProvinceId(''); setShowForm(false); };

  return (
    <div className="min-h-screen bg-slate-50 p-6" dir="ltr">
      <div className="flex items-center justify-between mb-8 bg-white p-6 rounded-2xl border shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2.5 bg-slate-50 rounded-xl"><ChevronLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2"><MapPin className="text-orange-600"/> Districts</h1>
            <p className="text-slate-500 text-sm mt-1 text-left" dir="rtl">اضلاع کا انتظام</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData} className="p-3 border rounded-xl"><RefreshCw size={18} className={loading ? 'animate-spin' : ''}/></button>
          {!showForm && <button onClick={() => setShowForm(true)} className="bg-slate-900 text-white py-3 px-5 rounded-xl flex items-center gap-2"><Plus size={18}/> Add District</button>}
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl font-bold" dir="rtl">{error}</div>}

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Province</label>
                <select value={provinceId} onChange={(e) => setProvinceId(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-slate-50">
                  <option value="">Select Province...</option>
                  {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">District Code</label>
                <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. LHR" className="w-full px-4 py-3 border rounded-xl bg-slate-50" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">District Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lahore" className="w-full px-4 py-3 border rounded-xl bg-slate-50" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={resetForm} className="px-5 py-3 border rounded-xl">Cancel</button>
              <button type="submit" className="px-6 py-3 bg-orange-600 text-white font-bold rounded-xl">Save Record</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border overflow-hidden">
        {loading ? <div className="p-12 text-center">Loading...</div> : 
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b"><tr className="text-xs text-slate-500 uppercase"><th className="p-4">Code</th><th className="p-4">Name</th><th className="p-4 text-center">Actions</th></tr></thead>
            <tbody className="divide-y">
              {districts.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded border font-bold">{item.code}</span></td>
                  <td className="p-4 font-semibold">{item.name}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => handleEdit(item)} className="p-2 text-blue-500"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-red-500"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </div>
  );
}