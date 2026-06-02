"use client";

import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import { ToastProvider } from "@/components/ToastProvider";
import { usePathname } from "next/navigation";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <AuthProvider>
      <ToastProvider>
        {!isAdminRoute && <Navbar />}
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        {!isAdminRoute && <Footer />}
      </ToastProvider>
    </AuthProvider>
  );
}
