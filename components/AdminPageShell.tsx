"use client";

import { useState } from "react";
import AdminHeader from "@/components/AdminHeader";
import AdminSidebar from "@/components/AdminSidebar";
import RequireAuth from "@/components/RequireAuth";

export default function AdminPageShell({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <RequireAuth role="admin">
      <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#e0f2fe_0,transparent_32rem),linear-gradient(135deg,#f8fafc_0%,#eef2f7_45%,#f8fafc_100%)] text-gray-900">
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex min-h-screen flex-col md:pl-72">
          <AdminHeader title={title} onMenuClick={() => setSidebarOpen(true)} />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
