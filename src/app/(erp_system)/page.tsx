'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ERPRootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <p className="text-slate-500 text-lg">Loading dashboard...</p>
    </div>
  );
}
