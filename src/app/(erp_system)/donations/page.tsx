'use client';

import { useState, useEffect } from 'react';

export default function DonationsPage() {
  const [formData, setFormData] = useState({
    donorId: '', amount: '', receivedDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'CASH', category: 'GENERAL', shariaType: 'GENERAL',
    earmarking: 'GENERAL', earmarkedDoneeId: '', purpose: '', notes: ''
  });

  const [donors, setDonors] = useState<any[]>([]);
  const [donees, setDonees] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // فارم کے لیے ڈونرز اور مستحقین کی لسٹ لوڈ کرنا
    fetch('/api/donations/donors').then(res => res.json()).then(data => setDonors(data));
    fetch('/api/donations/donees').then(res => res.json()).then(data => setDonees(data));
    fetch('/api/donations').then(res => res.json()).then(data => setDonations(data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.donorId) { alert('Please select a donor'); return; }
    setLoading(true);

    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setMessage('✅ Donation recorded successfully!');
        setFormData({...formData, amount: '', purpose: '', notes: ''});
        // دوبارہ لسٹ لوڈ کریں
        fetch('/api/donations').then(res => res.json()).then(data => setDonations(data));
      }
    } catch (error) { setMessage('❌ Error recording donation'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-8 text-left" dir="ltr">
      <h1 className="text-3xl font-bold text-slate-800">
        Donation Receipts <span className="text-xl font-normal text-slate-500">(عطیات وصولی)</span>
      </h1>

      {message && <div className="p-4 rounded-lg bg-white border font-semibold">{message}</div>}

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold mb-6 text-emerald-600 border-b pb-2">
          Receive New Donation <span className="text-sm font-normal text-slate-400">(نیا عطیہ وصول کریں)</span>
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold mb-1">Select Donor *</label>
            <select required value={formData.donorId} onChange={e => setFormData({...formData, donorId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
              <option value="">-- Choose Donor --</option>
              {donors.map(d => <option key={d.id} value={d.id}>{d.name} ({d.mobileNo || 'No Phone'})</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Amount (PKR) *</label>
            <input type="number" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full p-2 border rounded-lg text-sm" placeholder="e.g. 50000" />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Date Received *</label>
            <input type="date" required value={formData.receivedDate} onChange={e => setFormData({...formData, receivedDate: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Sharia Fund Type (شرعی حیثیت) *</label>
            <select value={formData.shariaType} onChange={e => setFormData({...formData, shariaType: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
              <option value="GENERAL">General Donation (عام عطیہ)</option>
              <option value="ZAKAT">Zakat (زکوٰۃ)</option>
              <option value="SADAQAH">Sadaqah (صدقہ)</option>
              <option value="FITRANA">Fitrana (فطرانہ)</option>
              <option value="LILLAH">Lillah (للہ)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Category / Project (مد) *</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
              <option value="GENERAL">General/Anywhere</option>
              <option value="MARRIAGE">Marriage Help (شادی مد)</option>
              <option value="BUSINESS">Business Setup (کاروبار)</option>
              <option value="MEDICAL">Medical Treatment (علاج)</option>
              <option value="DEBT_RELIEF">Debt Relief (قرضہ اتارنا)</option>
              <option value="MAAN_GHAR">Maan Ghar Old Home (ماں گھر)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Earmarking / Type</label>
            <select value={formData.earmarking} onChange={e => setFormData({...formData, earmarking: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
              <option value="GENERAL">General (کسی بھی غریب کے لیے)</option>
              <option value="EARMARKED_DONEE">Earmarked Donee (مخصوص بندے کے لیے)</option>
            </select>
          </div>

          {formData.earmarking === 'EARMARKED_DONEE' && (
            <div className="md:col-span-3 bg-amber-50 p-4 rounded-lg border border-amber-200">
              <label className="block text-xs font-bold text-amber-900 mb-1">Select Specific Beneficiary (مخصوص مستحق منتخب کریں) *</label>
              <select required={formData.earmarking === 'EARMARKED_DONEE'} value={formData.earmarkedDoneeId} onChange={e => setFormData({...formData, earmarkedDoneeId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                <option value="">-- Choose Beneficiary --</option>
                {donees.map(d => (
                  <option key={d.id} value={d.id} disabled={formData.shariaType === 'ZAKAT' && d.isSyed}>
                    {d.name} {d.isSyed ? '(سادات - زکوٰۃ ممنوع)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="md:col-span-3 flex justify-end">
            <button type="submit" disabled={loading} className="bg-emerald-600 text-white font-semibold px-6 py-2.5 rounded-lg text-sm">
              Save Donation & Issue Receipt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}