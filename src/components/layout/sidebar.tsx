import Link from 'next/link';

export default function Sidebar() {
  return (
    <div className="w-64 h-screen bg-slate-900 text-white fixed left-0 top-0 flex flex-col shadow-xl z-50">
      <div className="p-6 text-2xl font-bold border-b border-slate-800 text-center text-emerald-400">
        ماں گھر - NGO
      </div>
      
      {/* ہم نے overflow-y-auto لگایا ہے تاکہ اگر لنکس زیادہ ہوں تو سائیڈ بار سکرول ہو سکے */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        
        {/* ── مین لنکس ── */}
        <Link href="/" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors">
          Dashboard (ڈیش بورڈ)
        </Link>
        <Link href="/donors" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors">
          Donors / Vendors
        </Link>
        <Link href="/donees" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors">
          Beneficiaries (مستحقین)
        </Link>
        <Link href="/donations" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors">
          Donations (عطیات وصولی)
        </Link>
        <Link href="/vouchers" className="block px-4 py-3 rounded-lg hover:bg-slate-800 text-emerald-400 font-semibold transition-colors border border-slate-700 mt-2">
          Journal / Vouchers (واؤچرز)
        </Link>

        {/* ── فنانس سیٹ اپ ── */}
        <div className="pt-6 pb-2">
          <p className="px-4 text-xs font-bold text-indigo-400 uppercase tracking-wider">
            Finance Setup
          </p>
        </div>
        <Link href="/accounts" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Chart of Accounts
        </Link>
        <Link href="/cost-centers" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Cost Centers
        </Link>

        {/* ── علاقائی سیٹ اپ ── */}
        <div className="pt-4 pb-2">
          <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
            Geography Setup
          </p>
        </div>
        <Link href="/setup/countries" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Countries (ممالک)
        </Link>
        <Link href="/setup/provinces" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Provinces (صوبے)
        </Link>
        <Link href="/setup/districts" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Districts (اضلاع)
        </Link>
        <Link href="/setup/cities" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Cities (شہر)
        </Link>
        NP{/* ── سسٹم سیٹ اپ ── */}
        <div className="pt-4 pb-2">
          <p className="px-4 text-xs font-bold text-amber-500 uppercase tracking-wider">
            System Setup
          </p>
        </div>
        <Link href="/setup/roles" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Roles (عہدے)
        </Link>
        <Link href="/setup/users" className="block px-4 py-2.5 rounded-lg hover:bg-slate-800 transition-colors text-sm text-slate-300">
          Users (صارفین)
        </Link>
      </nav>

      <div className="p-4 border-t border-slate-800 text-sm text-center text-slate-500">
        NGO ERP - Version 1.0
      </div>
    </div>
  );
}