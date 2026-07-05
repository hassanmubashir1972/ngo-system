'use client';

import { useState, useEffect } from 'react';

export default function ChartOfAccountsPage() {
  const [formData, setFormData] = useState({
    code: '', name: '', nameUrdu: '', type: 'ASSET',
    description: '', parentId: '', fundType: '', openingBalance: '0'
  });

  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchAccounts = async () => {
    const res = await fetch('/api/accounting/accounts');
    const data = await res.json();
    if (Array.isArray(data)) setAccounts(data);
  };

  useEffect(() => { fetchAccounts(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/accounting/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setMessage('✅ Account created successfully!');
        setFormData({
          code: '', name: '', nameUrdu: '', type: 'ASSET',
          description: '', parentId: '', fundType: '', openingBalance: '0'
        });
        fetchAccounts();
      } else {
        const err = await res.json();
        setMessage(`❌ Error: ${err.error}`);
      }
    } catch (error) {
      setMessage('❌ Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left" dir="ltr">
      <h1 className="text-2xl font-bold text-slate-800">
        Chart of Accounts <span className="text-lg font-normal text-slate-500">(چارٹ آف اکاؤنٹس)</span>
      </h1>

      {message && <div className="p-4 rounded-lg bg-white border font-semibold text-sm">{message}</div>}

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Account Code *</label>
            <input type="text" required placeholder="e.g. 1001" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account Name (English) *</label>
            <input type="text" required placeholder="e.g. Cash in Hand" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account Name (Urdu)</label>
            <input type="text" placeholder="مثلاً کیش ان ہینڈ" value={formData.nameUrdu} onChange={e => setFormData({...formData, nameUrdu: e.target.value})} className="w-full p-2 border rounded-lg text-sm text-right" dir="rtl" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Account Type *</label>
            <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
              <option value="ASSET">Asset (اثاثہ)</option>
              <option value="LIABILITY">Liability (واجبات)</option>
              <option value="EQUITY">Equity (سرمایہ)</option>
              <option value="REVENUE">Revenue (آمدنی)</option>
              <option value="EXPENSE">Expense (اخراجات)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Parent Account (If Sub-Account)</label>
            <select value={formData.parentId} onChange={e => setFormData({...formData, parentId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
              <option value="">-- Main Head Account --</option>
              {accounts.filter(a => !a.parentId).map(a => (
                <option key={a.id} value={a.id}>{a.code} - {a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Opening Balance</label>
            <input type="number" value={formData.openingBalance} onChange={e => setFormData({...formData, openingBalance: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold p-2 rounded-lg text-sm transition-colors">
              {loading ? 'Saving...' : 'Save Account Ledger'}
            </button>
          </div>
        </form>
      </div>

      {/* Accounts Tree/List Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <h2 className="text-lg font-bold p-4 border-b text-slate-700 bg-slate-50">Chart of Accounts List</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/50 text-slate-500 text-xs font-semibold uppercase border-b">
                <th className="p-3">Code</th>
                <th className="p-3">Account Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Parent Head</th>
                <th className="p-3 text-right">Current Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm text-slate-600">
              {accounts.map(account => (
                <tr key={account.id} className={`hover:bg-slate-50 ${account.parentId ? 'bg-slate-50/30' : 'font-semibold text-slate-800'}`}>
                  <td className="p-3">{account.code}</td>
                  <td className="p-3">
                    {account.parentId ? '— ' : ''}{account.name} 
                    {account.nameUrdu && <span className="text-slate-400 text-xs ml-2">({account.nameUrdu})</span>}
                  </td>
                  <td className="p-3 text-xs">{account.type}</td>
                  <td className="p-3 text-xs text-slate-400">{account.parent?.name || 'Main Head'}</td>
                  <td className="p-3 text-right font-mono">Rs {parseFloat(account.currentBalance).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}