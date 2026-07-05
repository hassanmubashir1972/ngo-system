'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Users, DollarSign, Send, Wallet, TrendingUp, 
  ArrowUpRight, Activity, ChevronLeft, PieChart, HeartHandshake
} from 'lucide-react';

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);

  // فرضی ڈیٹا (Mock Data) تاکہ ڈیش بورڈ فوراً نظر آئے
  const stats = {
    totalReceived: 4500000,
    totalDisbursed: 2800000,
    fundBalance: 1700000,
    totalDonors: 1250,
    newDonorsThisMonth: 45,
    totalDonees: 340,
    activePrograms: 8,
  };

  const trendData = [
    { month: 'Jan', received: 400000, disbursed: 250000 },
    { month: 'Feb', received: 450000, disbursed: 300000 },
    { month: 'Mar', received: 600000, disbursed: 350000 },
    { month: 'Apr', received: 550000, disbursed: 400000 },
    { month: 'May', received: 700000, disbursed: 450000 },
    { month: 'Jun', received: 850000, disbursed: 500000 },
  ];

  const programBreakdown = [
    { name: 'Education Fund', amount: 1500000, color: 'bg-blue-500' },
    { name: 'Medical Help', amount: 1200000, color: 'bg-rose-500' },
    { name: 'Marriage Support', amount: 800000, color: 'bg-purple-500' },
    { name: 'Maan Ghar (Old Home)', amount: 1000000, color: 'bg-emerald-500' },
  ];

  useEffect(() => {
    // مستقبل میں یہاں API سے ڈیٹا لانے کا کوڈ آئے گا
    setTimeout(() => setLoading(false), 500);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Activity className="animate-spin text-emerald-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8" dir="ltr">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors shadow-sm">
            <ChevronLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <PieChart className="text-emerald-600" size={28} /> Analytics & Reports
            </h1>
            <p className="text-slate-500 font-medium mt-1">
              Overview of NGO financial and operational metrics
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <select className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none shadow-sm focus:ring-2 focus:ring-emerald-500 cursor-pointer">
            <option>Last 6 Months</option>
            <option>This Year</option>
            <option>Last Year</option>
            <option>All Time</option>
          </select>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Total Received */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
            <DollarSign size={80} className="text-emerald-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Donations</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mb-2">Rs. {(stats.totalReceived / 1000000).toFixed(2)}M</h3>
            <p className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 w-max px-2 py-1 rounded-md">
              <TrendingUp size={14} /> +12.5% vs last period
            </p>
          </div>
        </div>

        {/* Total Disbursed */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
            <Send size={80} className="text-blue-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Disbursed</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mb-2">Rs. {(stats.totalDisbursed / 1000000).toFixed(2)}M</h3>
            <p className="text-xs font-bold text-blue-600 flex items-center gap-1 bg-blue-50 w-max px-2 py-1 rounded-md">
              Target Achieved 65%
            </p>
          </div>
        </div>

        {/* Total Donors */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
            <HeartHandshake size={80} className="text-rose-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Registered Donors</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mb-2">{stats.totalDonors}</h3>
            <p className="text-xs font-bold text-rose-600 flex items-center gap-1 bg-rose-50 w-max px-2 py-1 rounded-md">
              <ArrowUpRight size={14} /> {stats.newDonorsThisMonth} new this month
            </p>
          </div>
        </div>

        {/* Total Donees */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
            <Users size={80} className="text-purple-500" />
          </div>
          <div className="relative z-10">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Active Donees</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mb-2">{stats.totalDonees}</h3>
            <p className="text-xs font-bold text-purple-600 flex items-center gap-1 bg-purple-50 w-max px-2 py-1 rounded-md">
              Across {stats.activePrograms} programs
            </p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side - Trend Graph */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold text-slate-800">Donation & Disbursement Trends</h2>
            <div className="flex items-center gap-4 text-sm font-bold">
              <span className="flex items-center gap-2 text-emerald-600"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Received</span>
              <span className="flex items-center gap-2 text-blue-600"><span className="w-3 h-3 rounded-full bg-blue-500"></span> Disbursed</span>
            </div>
          </div>
          
          {/* Simple CSS Bar Chart */}
          <div className="h-64 flex items-end justify-between gap-2 md:gap-4 mt-10 border-b border-slate-200 pb-2 relative">
            {/* Grid lines */}
            <div className="absolute w-full h-full flex flex-col justify-between pointer-events-none opacity-10">
              <div className="border-b border-slate-800 w-full h-1/4"></div>
              <div className="border-b border-slate-800 w-full h-1/4"></div>
              <div className="border-b border-slate-800 w-full h-1/4"></div>
              <div className="border-b border-slate-800 w-full h-1/4"></div>
            </div>

            {trendData.map((data, idx) => {
              const maxVal = Math.max(...trendData.map(d => Math.max(d.received, d.disbursed)));
              const receivedHeight = `${(data.received / maxVal) * 100}%`;
              const disbursedHeight = `${(data.disbursed / maxVal) * 100}%`;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative z-10">
                  <div className="w-full flex items-end justify-center gap-1 md:gap-2 h-full">
                    {/* Received Bar */}
                    <div 
                      style={{ height: receivedHeight }} 
                      className="w-1/2 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-md relative hover:opacity-80 transition-all cursor-pointer"
                      title={`Received: Rs. ${data.received}`}
                    ></div>
                    {/* Disbursed Bar */}
                    <div 
                      style={{ height: disbursedHeight }} 
                      className="w-1/2 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md relative hover:opacity-80 transition-all cursor-pointer"
                      title={`Disbursed: Rs. ${data.disbursed}`}
                    ></div>
                  </div>
                  <span className="text-xs font-bold text-slate-500">{data.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side - Program Breakdown */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 mb-8">Welfare Programs Summary</h2>
          
          <div className="flex-1 flex flex-col justify-center gap-8">
            {programBreakdown.map((prog, idx) => {
              const total = programBreakdown.reduce((acc, curr) => acc + curr.amount, 0);
              const percentage = Math.round((prog.amount / total) * 100);

              return (
                <div key={idx}>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-bold text-slate-700">{prog.name}</span>
                    <div className="text-right">
                      <span className="text-sm font-extrabold text-slate-800">Rs. {(prog.amount / 1000000).toFixed(2)}M</span>
                      <span className="text-xs text-slate-400 font-bold ml-2">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${prog.color} transition-all duration-1000`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <Link href="/analytics/funds" className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center justify-center gap-2 transition-colors">
              View Detailed Fund Reports <ArrowUpRight size={16} />
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}