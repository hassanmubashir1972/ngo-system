import React from "react";
import { Toaster } from "react-hot-toast";
import QueryProvider from "../QueryProvider";

export default function ERPSystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="erp-wrapper min-h-screen bg-slate-50 text-slate-900">
      <QueryProvider>
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      </QueryProvider>
    </div>
  );
}