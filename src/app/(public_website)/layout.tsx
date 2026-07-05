import React from "react";

export default function ERPSystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="erp-wrapper min-h-screen">
      {/* اگر آپ مستقبل میں کوئی سائیڈ بار (Sidebar) پورے ERP پر دکھانا چاہیں تو وہ یہاں آئے گا */}
      {children}
    </div>
  );
}