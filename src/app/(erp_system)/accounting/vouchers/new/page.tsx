'use client';
import { useState, useEffect } from 'react';

export default function NewVoucherPage() {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    reference: '',
    entryType: 'General',
  });

  const [lines, setLines] = useState([
    { accountId: '', costCenterId: '', donorId: '', doneeId: '', debitAmount: '', creditAmount: '', narration: '' },
    { accountId: '', costCenterId: '', donorId: '', doneeId: '', debitAmount: '', creditAmount: '', narration: '' }
  ]);

  // Master Data States
  const [accounts, setAccounts] = useState<any[]>([]);
  const [costCenters, setCostCenters] = useState<any[]>([]);
  const [donors, setDonors] = useState<any[]>([]);
  const [donees, setDonees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch Master Data
  useEffect(() => {
    Promise.all([
      fetch('/api/accounting/accounts').then(res => res.json()),
      fetch('/api/cost-centers').then(res => res.json()),
      fetch('/api/donations/donors').then(res => res.ok ? res.json() : []), // Handle cases where API might not exist yet
      fetch('/api/donations/donees').then(res => res.ok ? res.json() : [])
    ]).then(([accs, ccs, dons, dns]) => {
      setAccounts(Array.isArray(accs) ? accs.filter(a => a.parentId) : []); // Only show sub-accounts
      setCostCenters(Array.isArray(ccs) ? ccs : []);
      setDonors(Array.isArray(dons) ? dons : []);
      setDonees(Array.isArray(dns) ? dns : []);
    });
  }, []);

  const addLine = () => {
    setLines([...lines, { accountId: '', costCenterId: '', donorId: '', doneeId: '', debitAmount: '', creditAmount: '', narration: '' }]);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const updateLine = (index: number, field: string, value: string) => {
    const newLines: any = [...lines];
    newLines[index][field] = value;
    // Auto zero out credit if debit is entered, and vice versa
    if (field === 'debitAmount' && value !== '' && value !== '0') newLines[index]['creditAmount'] = '0';
    if (field === 'creditAmount' && value !== '' && value !== '0') newLines[index]['debitAmount'] = '0';
    setLines(newLines);
  };

  const totalDebit = lines.reduce((sum, line) => sum + (parseFloat(line.debitAmount) || 0), 0);
  const totalCredit = lines.reduce((sum, line) => sum + (parseFloat(line.creditAmount) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) {
      setMessage('❌ Error: Debit and Credit totals must be equal.');
      return;
    }
    if (totalDebit <= 0) {
      setMessage('❌ Error: Total amount must be greater than zero.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/accounting/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, lines })
      });

      const data = await res.json();
      if (res.ok) {
        window.location.href = '/vouchers'; // Redirect on success
      } else {
        setMessage(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setMessage('❌ Connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left" dir="ltr">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            New Journal Entry <span className="text-lg font-normal text-slate-500">(نیا واؤچر)</span>
          </h1>
        </div>
      </div>

      {message && <div className="p-4 rounded-lg bg-red-50 border border-red-200 font-semibold text-sm text-red-600">{message}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Header Section */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Date *</label>
            <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Voucher Type</label>
            <select value={formData.entryType} onChange={e => setFormData({...formData, entryType: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white">
              <option value="General">General Journal (JV)</option>
              <option value="Donation Receipt">Donation Receipt (CRV/BRV)</option>
              <option value="Disbursement">Disbursement / Expense (CPV/BPV)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Reference (e.g. Cheque No)</label>
            <input type="text" value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" placeholder="Optional" />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Description / Narration *</label>
            <input type="text" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" placeholder="Brief description of this entry" />
          </div>
        </div>

        {/* Lines Section */}
        <div className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase font-bold">
              <tr>
                <th className="p-3 w-48">Account *</th>
                <th className="p-3 w-40">Cost Center (Project)</th>
                <th className="p-3 w-40">Donor (If Receipt)</th>
                <th className="p-3 w-40">Donee (If Expense)</th>
                <th className="p-3 w-28 text-right">Debit (Rs)</th>
                <th className="p-3 w-28 text-right">Credit (Rs)</th>
                <th className="p-3 w-10 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="p-2">
                    <select required value={line.accountId} onChange={e => updateLine(index, 'accountId', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                      <option value="">-- Select --</option>
                      {accounts.map(a => <option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select value={line.costCenterId} onChange={e => updateLine(index, 'costCenterId', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                      <option value="">(None)</option>
                      {costCenters.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select value={line.donorId} onChange={e => updateLine(index, 'donorId', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                      <option value="">(None)</option>
                      {donors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <select value={line.doneeId} onChange={e => updateLine(index, 'doneeId', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs bg-white">
                      <option value="">(None)</option>
                      {donees.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </td>
                  <td className="p-2">
                    <input type="number" min="0" step="0.01" value={line.debitAmount} onChange={e => updateLine(index, 'debitAmount', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs text-right" placeholder="0.00" />
                  </td>
                  <td className="p-2">
                    <input type="number" min="0" step="0.01" value={line.creditAmount} onChange={e => updateLine(index, 'creditAmount', e.target.value)} className="w-full p-2 border border-slate-200 rounded text-xs text-right" placeholder="0.00" />
                  </td>
                  <td className="p-2 text-center">
                    <button type="button" onClick={() => removeLine(index)} className="text-red-500 hover:text-red-700 font-bold p-1">✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-3 border-t border-slate-100 bg-slate-50">
            <button type="button" onClick={addLine} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wide">
              + Add Line
            </button>
          </div>
        </div>

        {/* Footer / Totals Section */}
        <div className="p-6 bg-slate-100 border-t border-slate-200 flex justify-between items-center">
          <button type="submit" disabled={loading || !isBalanced || totalDebit === 0} className={`px-8 py-3 rounded-lg font-bold text-white transition-colors shadow-sm ${(!isBalanced || totalDebit === 0) ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'}`}>
            {loading ? 'Posting...' : 'Post Journal Entry'}
          </button>
          
          <div className="flex gap-8 text-right pr-12">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Total Debit</p>
              <p className={`text-xl font-mono font-bold ${!isBalanced ? 'text-red-600' : 'text-slate-800'}`}>
                {totalDebit.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Total Credit</p>
              <p className={`text-xl font-mono font-bold ${!isBalanced ? 'text-red-600' : 'text-slate-800'}`}>
                {totalCredit.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}