'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [companies, setCompanies] = useState<any[]>([]);
  const [rememberMe, setRememberMe] = useState(false);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // پیج لوڈ ہوتے ہی کمپنیوں کی لسٹ منگوائیں
  useEffect(() => {
    fetch('/api/setup/companies')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load companies');
        const text = await res.text();
        if (text.startsWith('<')) throw new Error('Invalid JSON response');
        return JSON.parse(text);
      })
      .then(data => {
        if (Array.isArray(data)) {
          setCompanies(data);
          if (data.length === 1) setCompanyId(data[0].id);
        }
      })
      .catch(err => {
        console.error("Error fetching companies:", err);
        setError("کمپنیوں کا ڈیٹا لانے میں مسئلہ پیش آیا۔");
      });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      setError('براہ کرم آگے بڑھنے کے لیے کمپنی کا انتخاب کریں۔');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, companyId, rememberMe }),
      });

      const data = await res.json();

      if (res.ok) {
        // اصل مطلوبہ صفحے پر جائیں (اگر کوئی redirect پیرامیٹر ہے) ورنہ ڈیش بورڈ
        const redirectTo = searchParams.get('redirect') || '/dashboard';
        router.push(redirectTo);
        router.refresh();
      } else {
        setError(data.error || 'لاگ ان میں مسئلہ پیش آیا');
      }
    } catch (err) {
      setError('سرور سے رابطہ نہیں ہو سکا');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-100 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
        
        <div className="bg-emerald-600 p-8 text-center">
          <h1 className="text-3xl font-extrabold text-white tracking-wider">NGO ERP</h1>
          <p className="text-emerald-100 mt-2 font-medium">سسٹم لاگ ان</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-bold text-center" dir="rtl">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5" dir="ltr">
            {/* کمپنی کا ڈراپ ڈاؤن */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Select Branch / Company</label>
              <select 
                required 
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-700 bg-slate-50"
              >
                <option value="">-- Choose Company --</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-700 bg-slate-50"
                placeholder="admin@ngo.com"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-700 bg-slate-50"
                placeholder="••••••••"
              />
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="rememberMe" className="text-sm font-medium text-slate-600 cursor-pointer select-none">
                Remember Me (30 days)
              </label>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg mt-4"
            >
              {loading ? 'Please wait...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}