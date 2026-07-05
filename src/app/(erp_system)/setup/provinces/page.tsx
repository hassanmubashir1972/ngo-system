'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Map, Plus, Trash2, Edit, Save, X, 
  RefreshCw, ChevronLeft, ShieldAlert 
} from 'lucide-react';

interface Province {
  id: string;
  code: string;
  name: string;
  countryId?: string;
}

export default function ProvincesPage() {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [countries, setCountries] = useState<any[]>([]); // For Dropdown
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  const [showForm, setShowForm] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [countryId, setCountryId] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setError('');
    try {
      // Fetch Provinces
      const provRes = await fetch('/api/setup/provinces');
      if (provRes.ok) {
        const provText = await provRes.text();
        if (!provText.startsWith('<')) setProvinces(JSON.parse(provText));
      }

      // Fetch Countries for dropdown
      const countRes = await fetch('/api/setup/countries');
      if (countRes.ok) {
        const countText = await countRes.text();
        if (!countText.startsWith('<')) setCountries(JSON.parse(countText));
      }
    } catch (err: any) {
      setError('ڈیٹا لوڈ کرنے میں مسئلہ پیش آیا۔');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    try {
      const method = editingId ? 'PUT' : 'POST';
      const bodyData = { id: editingId, code, name, countryId };
      const res = await fetch('/api/setup/provinces', {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });
      if (!res.ok) throw new Error('Failed to save');
      resetForm(); fetchData();
    } catch (err: any) {
      setError('ڈیٹا محفوظ کرنے میں مسئلہ پیش آیا۔');
    }
  };

  const handleEdit = (item: Province) => {
    setEditingId(item.id); setCode(item.code); setName(item.name); setCountryId(item.countryId || ''); setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete?')) return;
    try {
      const res = await fetch('/api/setup/provinces', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('Failed to delete');
      fetchData();
    } catch (err: any) { setError('حذف کرنے میں مسئلہ پیش آیا۔'); }
  };

  const resetForm = () => { setEditingId(null); setCode(''); setName(''); setCountryId(''); setShowForm(false); };

  return (
    <div className="min-h-screen bg-slate-50 p-6" dir="ltr">
      <div className="flex items-center justify-between mb-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 border border-slate-200"><ChevronLeft size={20} /></Link>
          <div>
            <div className="flex items-center gap-2">
              <Map className="text-orange-600" size={24} />
              <h1 className="text-2xl font-extrabold text-slate-800">Provinces / States</h1>
            </div>
            <p className="text-slate-500 text-sm font-medium mt-1 text-left" dir="rtl">صوبوں کا انتظام</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData} className="p-3 text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl"><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
          {!showForm && <button onClick={() => setShowForm(true)} className="bg-slate-900 text-white font-bold py-3 px-5 rounded-xl flex items-center gap-2"><Plus size={18} /> Add Province</button>}
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 font-semibold" dir="rtl"><ShieldAlert size={20} />{error}</div>}

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8">
          <div className="flex justify-between border-b pb-4 mb-6">
            <h2 className="text-lg font-bold">{editingId ? 'Edit Province' : 'Add New Province'}</h2>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Country</label>
                <select value={countryId} onChange={(e) => setCountryId(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-slate-50">
                  <option value="">Select Country...</option>
                  {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Code</label>
                <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. PB" className="w-full px-4 py-3 rounded-xl border bg-slate-50" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">Province Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Punjab" className="w-full px-4 py-3 rounded-xl border bg-slate-50" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={resetForm} className="px-5 py-3 border text-slate-600 rounded-xl">Cancel</button>
              <button type="submit" className="px-6 py-3 bg-orange-600 text-white font-bold rounded-xl flex items-center gap-2"><Save size={18} /> Save</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? <div className="p-12 text-center"><RefreshCw className="animate-spin mx-auto text-orange-600 mb-3" size={32} /></div> : 
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b"><tr className="text-xs text-slate-500 uppercase"><th className="p-4">Code</th><th className="p-4">Name</th><th className="p-4 text-center">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {provinces.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold"><span className="bg-slate-100 px-2 py-1 rounded-lg border">{item.code}</span></td>
                  <td className="p-4 font-semibold">{item.name}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => handleEdit(item)} className="p-2 text-blue-500"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-red-500"><Trash2 size={16} /></button>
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