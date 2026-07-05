'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { PlusCircle, Send, PieChart, LayoutGrid, LogOut } from 'lucide-react';
import { useSessionRefresher } from '../../hooks/useSessionRefresher';

export default function TopNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useSessionRefresher();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // لاگ ان پیج پر ٹاپ نیویگیشن نہ دکھائیں
  if (pathname === '/login') return null;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const initials = user?.email?.charAt(0).toUpperCase() || 'A';
  const displayName = user?.email?.split('@')[0] || 'User';

  return (
    <div className="h-14 bg-slate-900 text-white flex items-center px-4 shadow-md sticky top-0 z-50">
      
      {/* Odoo Style Grid Icon (Back to Apps) */}
      <Link href="/" className="p-2 hover:bg-slate-700 rounded-lg transition-colors group" title="Back to Main Menu">
        <LayoutGrid className="w-5 h-5 text-slate-300 group-hover:text-white" />
      </Link>
      
      {/* System Title */}
      <div className="ml-4 font-semibold text-lg tracking-wide hidden sm:block">
        Maan Ghar ERP <span className="text-emerald-400 font-normal text-sm ml-2">v2.1</span>
      </div>

      {/* Quick Action Links */}
      <div className="hidden md:flex items-center ml-8 gap-1">
        <Link href="/donations/receipts/new" className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors">
          <PlusCircle size={16} className="text-emerald-400" />
          <span>New Receipt</span>
        </Link>
        <Link href="/donations/disbursements/new" className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors">
          <Send size={16} className="text-blue-400" />
          <span>Disbursement</span>
        </Link>
        <Link href="/analytics" className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors">
          <PieChart size={16} className="text-purple-400" />
          <span>Analytics Dashboard</span>
        </Link>
      </div>

      {/* Right Side (User Profile + Logout) */}
      <div className="ml-auto flex items-center gap-4 relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="text-sm font-medium text-slate-300 hidden md:block">
            {displayName}
          </div>
          <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-bold border border-slate-600 hover:bg-emerald-500 transition-colors shadow-sm">
            {initials}
          </div>
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
