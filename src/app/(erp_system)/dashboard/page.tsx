'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Users, DollarSign, BookOpen, Settings, ChevronLeft, 
  LayoutGrid, PieChart, ClipboardList, Database, Briefcase, List, 
  UserPlus, Map, Building, FileText, Megaphone, UserCheck, HardDrive, Globe,
  Banknote, CalendarDays, Wallet, LogOut, BarChart3, TrendingUp, PlusCircle, Send
} from 'lucide-react';

// آپ کے فولڈر سٹرکچر کے مطابق تمام ماڈیولز (Analytics کا اضافہ کر دیا گیا ہے)
const MODULES = [
  { id: 'analytics', name: 'Analytics & Reports', icon: BarChart3, color: 'bg-indigo-600' },
  { id: 'donations', name: 'Donations', icon: DollarSign, color: 'bg-emerald-600' },
  { id: 'accounting', name: 'Accounting', icon: FileText, color: 'bg-blue-600' },
  { id: 'hrm', name: 'HRM', icon: UserCheck, color: 'bg-teal-600' },
  { id: 'crm', name: 'CRM', icon: Megaphone, color: 'bg-rose-600' },
  { id: 'setup', name: 'Setup', icon: Settings, color: 'bg-orange-600' },
  { id: 'administration', name: 'Administration', icon: Users, color: 'bg-purple-600' },
  { id: 'database', name: 'Database', icon: HardDrive, color: 'bg-slate-700' },
];

// آپ کے (erp_system) کی روٹنگ کے عین مطابق سب-مینیو لنکس
const SUB_MENUS = {
  analytics: [
    { name: 'Main Dashboard (Summary)', icon: PieChart, link: '/analytics' },
    { name: 'Funds & Balances', icon: Wallet, link: '/analytics/funds' },
    { name: 'Trends Analysis', icon: TrendingUp, link: '/analytics/trends' },
  ],
  donations: [
    { name: 'Donors', icon: UserPlus, link: '/donations/donors' },
    { name: 'Donees', icon: Users, link: '/donations/donees' },
    { name: 'Donation Receipts', icon: ClipboardList, link: '/donations/receipts' },
    { name: 'Disbursements', icon: Send, link: '/donations/disbursements' },
  ],
  accounting: [
    { name: 'Accounts', icon: BookOpen, link: '/accounting/accounts' },
    { name: 'All Vouchers', icon: List, link: '/accounting/vouchers' },
    { name: 'New Voucher', icon: Briefcase, link: '/accounting/vouchers/new' },
    { name: 'Reports', icon: PieChart, link: '/accounting/reports' },
  ],
  hrm: [
    { name: 'Employees', icon: Users, link: '/hrm/employees' },
    { name: 'Attendance', icon: CalendarDays, link: '/hrm/attendance' },
    { name: 'Leaves', icon: ClipboardList, link: '/hrm/leaves' },
    { name: 'Salaries', icon: Banknote, link: '/hrm/salaries' },
    { name: 'Advances', icon: Wallet, link: '/hrm/advances' },
    { name: 'Loans', icon: Briefcase, link: '/hrm/loans' },
    { name: 'Reports', icon: PieChart, link: '/hrm/reports' },
  ],
  crm: [
    { name: 'Campaigns', icon: Megaphone, link: '/crm/campaigns' },
    { name: 'Leads', icon: UserPlus, link: '/crm/leads' },
    { name: 'Reports', icon: PieChart, link: '/crm/reports' },
  ],
  setup: [
    { name: 'Companies', icon: Building, link: '/setup/companies' },
    { name: 'Cost Centers', icon: LayoutGrid, link: '/setup/cost-centers' },
    { name: 'Countries', icon: Map, link: '/setup/countries' },
    { name: 'Provinces', icon: Map, link: '/setup/provinces' },
    { name: 'Districts', icon: Map, link: '/setup/districts' },
    { name: 'Cities', icon: Building, link: '/setup/cities' },
  ],
  administration: [
    { name: 'Users', icon: Users, link: '/administration/users' },
    { name: 'Roles', icon: Settings, link: '/administration/roles' },
  ],
  database: [
    { name: 'Backup', icon: Database, link: '/database/backup' },
    { name: 'Upload/Restore', icon: HardDrive, link: '/database/upload' },
  ]
};

export default function DashboardPage() {
  const [activeModule, setActiveModule] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 font-sans" dir="ltr">
      {/* Top Navbar */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-md">
        <div className="flex items-center gap-4 text-white">
          {activeModule ? (
            <button 
              onClick={() => setActiveModule(null)} 
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft size={24} />
            </button>
          ) : (
            <LayoutGrid size={24} className="text-slate-400" />
          )}
          <h1 className="text-xl font-bold tracking-tight">
            {activeModule ? MODULES.find(m => m.id === activeModule)?.name : 'NGO ERP System'}
          </h1>
        </div>

        {/* Quick Action Links */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/donations/receipts/new" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-200 hover:text-white bg-slate-800 hover:bg-emerald-600/20 hover:border-emerald-500 border border-transparent rounded-lg transition-all">
            <PlusCircle size={16} className="text-emerald-400" /> New Receipt
          </Link>
          <Link href="/donations/disbursements/new" className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-200 hover:text-white bg-slate-800 hover:bg-blue-600/20 hover:border-blue-500 border border-transparent rounded-lg transition-all">
            <Send size={16} className="text-blue-400" /> Disbursement
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm font-medium text-blue-400 hover:text-blue-300 flex items-center gap-2 transition-colors">
            <Globe size={16} /> Website
          </Link>
          <div className="h-6 w-px bg-slate-700"></div>
          
          {/* User Profile & Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold">A</div>
              <span className="text-sm font-medium hidden sm:block">Admin User</span>
            </div>
            <Link href="/login" className="text-slate-400 hover:text-red-400 transition-colors" title="Logout">
              <LogOut size={20} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8">
        {!activeModule ? (
          /* Home Screen - Modules Grid */
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {MODULES.map((mod) => (
              <button
                key={mod.id}
                onClick={() => setActiveModule(mod.id)}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center gap-4 hover:shadow-lg hover:border-slate-300 transition-all cursor-pointer group"
              >
                <div className={`${mod.color} p-4 rounded-xl text-white group-hover:scale-110 transition-transform duration-300`}>
                  <mod.icon size={32} />
                </div>
                <span className="font-bold text-slate-700">{mod.name}</span>
              </button>
            ))}
          </div>
        ) : (
          /* Sub-Dashboard Screen */
          <div className="animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {SUB_MENUS[activeModule as keyof typeof SUB_MENUS]?.map((item) => (
                <Link 
                  href={item.link}
                  key={item.name}
                  className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4 hover:border-blue-400 hover:ring-1 hover:ring-blue-400 transition-all text-left cursor-pointer"
                >
                  <item.icon className="text-blue-600" size={24} />
                  <span className="text-slate-700 font-semibold">{item.name}</span>
                </Link>
              ))}
            </div>
            
            <div className="mt-8 bg-white p-12 rounded-2xl border border-slate-200 text-center shadow-sm">
              <p className="text-slate-400 text-lg">Select an action above to proceed.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}