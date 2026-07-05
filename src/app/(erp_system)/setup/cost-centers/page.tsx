'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LayoutGrid, Plus, Trash2, Edit, Save, X, 
  RefreshCw, ChevronLeft, ShieldAlert 
} from 'lucide-react';

interface CostCenter {
  id: string;
  code: string;
  name: string;
  description: string;
}

export default function CostCentersPage() {
  const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  // فارم کی سٹیٹ
  const [showForm, setShowForm] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // ڈیٹا لوڈ کرنے کا فنکشن
  const fetchCostCenters = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/setup/cost-centers');
      if (!res.ok) throw new Error('Failed to fetch data from server');
      
      const text = await res.text();
      if (text.startsWith('<')) {
        throw new Error('Server returned HTML instead of JSON. Check API route path.');
      }
      
      const data = JSON.parse(text);
      if (Array.isArray(data)) {
        setCostCenters(data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'کاسٹ سینٹرز کا ڈیٹا لوڈ کرنے میں مسئلہ پیش آیا۔');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCostCenters();
  }, []);

  // ڈیٹا محفوظ کرنے کا فنکشن
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const payload = { code, name, description };

    try {
      const url = '/api/setup/cost-centers';
      const method = editingId ? 'PUT' : 'POST';
      const bodyData = editingId ? { id: editingId, ...payload } : payload;

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      if (!res.ok) throw new Error('Failed to save cost center information');

      resetForm();
      fetchCostCenters();
    } catch (err: any) {
      setError(err.message || 'ڈیٹا محفوظ کرنے میں مسئلہ پیش آیا۔');
    }
  };

  // ایڈٹ موڈ
  const handleEdit = (item: CostCenter) => {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setDescription(item.description);
    setShowForm(true);
  };

  // حذف کرنے کا فنکشن
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this cost center?')) return;
    
    try {
      const res = await fetch('/api/setup/cost-centers', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) throw new Error('Failed to delete record');
      fetchCostCenters();
    } catch (err: any) {
      setError(err.message || 'حذف کرنے میں مسئلہ پیش آیا۔');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6" dir="ltr">
      {/* ٹاپ نیویگیشن بار */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2.5 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors border border-slate-200">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <LayoutGrid className="text-orange-600" size={24} />
              <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Cost Centers</h1>
            </div>
            <p className="text-slate-500 text-sm font-medium mt-1 text-left" dir="rtl">
              کاسٹ سینٹرز کا انتظام (Setup Module)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <button onClick={fetchCostCenters} className="p-3 text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl hover:shadow-sm transition-all cursor-pointer">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          {!showForm && (
            <button onClick={() => setShowForm(true)} className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-5 rounded-xl flex items-center gap-2 transition-all shadow-sm cursor-pointer">
              <Plus size={18} /> Add Cost Center
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3 text-sm font-semibold" dir="rtl">
          <ShieldAlert size={20} className="shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8 animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">{editingId ? 'Edit Cost Center' : 'Create New Cost Center'}</h2>
              <p className="text-slate-400 text-xs font-medium mt-0.5 text-left" dir="rtl">{editingId ? 'معلومات کی تبدیلی' : 'نئے کاسٹ سینٹر کا اندراج'}</p>
            </div>
            <button onClick={resetForm} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Center Code</label>
                <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. CC-PRJ-01" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none bg-slate-50 text-slate-700 font-medium" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cost Center Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Healthcare Project Budget" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none bg-slate-50 text-slate-700 font-medium" />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description / Notes</label>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional details about allocation or specific projects" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none bg-slate-50 text-slate-700 font-medium" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button type="button" onClick={resetForm} className="px-5 py-3 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all cursor-pointer">Cancel</button>
              <button type="submit" className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer">
                <Save size={18} /> {editingId ? 'Update Record' : 'Save Center'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <RefreshCw className="animate-spin text-orange-600" size={32} />
            <p className="text-slate-500 font-medium">Loading cost centers, please wait...</p>
          </div>
        ) : costCenters.length === 0 ? (
          <div className="p-16 text-center">
            <LayoutGrid className="text-slate-300 mx-auto mb-4" size={48} />
            <p className="text-slate-600 font-bold text-lg">No Cost Center Configured</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Code</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cost Center Name</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {costCenters.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/75 transition-colors">
                    <td className="p-4 font-bold text-slate-700"><span className="bg-slate-100 px-2.5 py-1 rounded-lg text-sm border border-slate-200">{item.code}</span></td>
                    <td className="p-4 font-semibold text-slate-900">{item.name}</td>
                    <td className="p-4 text-slate-600 text-sm">{item.description || '—'}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => handleEdit(item)} className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer" title="Edit"><Edit size={16} /></button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer" title="Delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}