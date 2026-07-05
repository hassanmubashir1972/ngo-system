'use client';
import { useState, useEffect } from 'react';

export default function RolesPage() {
  const [formData, setFormData] = useState({ code: '', name: '' });
  const [roles, setRoles] = useState<any[]>([]);

  const fetchRoles = async () => {
    const res = await fetch('/api/administration/roles');
    setRoles(await res.json());
  };
  
  useEffect(() => { fetchRoles(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/administration/roles', { method: 'POST', body: JSON.stringify(formData) });
    setFormData({ code: '', name: '' });
    fetchRoles();
  };

  return (
    <div className="space-y-6 text-left" dir="ltr">
      <h1 className="text-2xl font-bold text-slate-800">
        Manage Roles <span className="text-lg font-normal text-slate-500">(عہدے / اختیارات)</span>
      </h1>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
          <input required placeholder="Role Code (e.g. ADMIN)" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} className="p-2 border border-slate-200 rounded-lg flex-1" />
          <input required placeholder="Role Name (e.g. Administrator)" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="p-2 border border-slate-200 rounded-lg flex-1" />
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors">
            Save Role
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <h2 className="text-lg font-bold p-4 border-b text-slate-700 bg-slate-50">System Roles</h2>
        <ul className="divide-y text-sm text-slate-700">
          {roles.map(r => (
            <li key={r.id} className="p-4 flex items-center">
              <span className="font-mono bg-slate-100 px-2 py-1 rounded text-xs mr-3 border border-slate-200">{r.code}</span>
              <span className="font-semibold">{r.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}