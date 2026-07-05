import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import TopNav from '../components/layout/TopNav';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Shauoor Welfare Society ERP',
  description: 'NGO Management System for Shauoor Welfare Society',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr">
      <body className={`${inter.className} bg-slate-50 flex flex-col min-h-screen text-slate-800`}>
        {/* نیا اوپر والا نیوی گیشن بار */}
        <TopNav />
        
        {/* مین کنٹینٹ اب پوری سکرین پر سینٹر میں آئے گا */}
        <main className="flex-1 w-full max-w-[1400px] mx-auto p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}
