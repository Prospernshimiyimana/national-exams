"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useUserCount, type RecentUser } from "@/hooks/useUserCount";

type AdminSidebarProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
};

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Exams", href: "/admin/exams", icon: FileText },
  { name: "Pending Exams", href: "/admin/pending", icon: Clock },
  { name: "Approved Exams", href: "/admin/approved", icon: CheckCircle2 },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Settings", href: "/admin/settings", icon: Settings },
] as const;

function initials(email?: string | null) {
  return email?.slice(0, 2).toUpperCase() || "AD";
}

type SidebarContentProps = {
  mobile?: boolean;
  userEmail?: string | null;
  onLogout: () => void;
  setOpen: (open: boolean) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
};

function SidebarContent({
  mobile = false,
  setOpen,
  collapsed,
  setCollapsed,
  userEmail,
  onLogout,
}: SidebarContentProps) {
  const pathname = usePathname();
  const { count: userCount, recentUsers } = useUserCount();
  const [showUsersDropdown, setShowUsersDropdown] = useState(false);

  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
        <Link
          href="/admin"
          onClick={() => setOpen(false)}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-950 shadow-sm">
            <Shield className="size-5" aria-hidden />
          </span>
          {(!collapsed || mobile) && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">
                Rwanda Exams Hub
              </span>
              <span className="block text-xs text-slate-500">Admin Console</span>
            </span>
          )}
        </Link>
        {mobile ? (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="size-5" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft
              className={`size-5 transition ${collapsed ? "rotate-180" : ""}`}
              aria-hidden
            />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className={`group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-white/10 hover:border-white/20 ${
            collapsed && !mobile ? "justify-center" : ""
          }`}
          title={collapsed && !mobile ? "Back to Website" : undefined}
        >
          <ExternalLink className="size-5 shrink-0" aria-hidden />
          {(!collapsed || mobile) && <span>Back to Website</span>}
        </Link>
        <div className="pt-4">
          {navigation.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            const showBadge = item.name === "Users" && userCount > 0;
            const isUsersItem = item.name === "Users";
            
            return (
              <div key={item.href} className="relative">
                <Link
                  href={item.href}
                  onClick={() => {
                    setOpen(false);
                    if (isUsersItem) setShowUsersDropdown(false);
                  }}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-400 hover:bg-white/10 hover:text-white"
                  } ${collapsed && !mobile ? "justify-center" : ""}`}
                  title={collapsed && !mobile ? item.name : undefined}
                  onMouseEnter={() => isUsersItem && !collapsed && !mobile && setShowUsersDropdown(true)}
                  onMouseLeave={() => isUsersItem && !collapsed && !mobile && setShowUsersDropdown(false)}
                >
                  <item.icon className="size-5 shrink-0" aria-hidden />
                  {(!collapsed || mobile) && (
                    <>
                      <span className="truncate">{item.name}</span>
                      {showBadge && (
                        <span className="ml-auto flex shrink-0 items-center justify-center rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-semibold text-white transition-all duration-300 group-hover:bg-emerald-400">
                          {userCount}
                        </span>
                      )}
                      {isUsersItem && !collapsed && !mobile && (
                        <ChevronRight className="ml-auto size-4 shrink-0 opacity-50 transition group-hover:opacity-100" />
                      )}
                    </>
                  )}
                </Link>
                
                {isUsersItem && !collapsed && !mobile && (
                  <AnimatePresence>
                    {showUsersDropdown && recentUsers.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-full top-0 z-50 ml-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl"
                        onMouseEnter={() => setShowUsersDropdown(true)}
                        onMouseLeave={() => setShowUsersDropdown(false)}
                      >
                        <div className="border-b border-white/10 px-4 py-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Recent Users
                          </p>
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {recentUsers.map((user) => (
                            <Link
                              key={user.uid}
                              href="/admin/users"
                              onClick={() => setShowUsersDropdown(false)}
                              className="flex items-center gap-3 border-b border-white/5 px-4 py-3 transition hover:bg-white/5 last:border-0"
                            >
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
                                {user.email.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-white">
                                  {user.email}
                                </p>
                                <div className="flex items-center gap-2">
                                  {user.role === "admin" && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/20 px-1.5 py-0.5 text-xs font-semibold text-blue-400">
                                      <Crown className="size-3" />
                                      Admin
                                    </span>
                                  )}
                                  {user.role === "user" && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-500/20 px-1.5 py-0.5 text-xs font-semibold text-slate-400">
                                      User
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                        <div className="border-t border-white/10 px-4 py-3">
                          <Link
                            href="/admin/users"
                            onClick={() => setShowUsersDropdown(false)}
                            className="flex items-center justify-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                          >
                            View all users
                            <ChevronRight className="size-4" />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        {(!collapsed || mobile) && (
          <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-white">
                {initials(userEmail)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {userEmail || "Admin"}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/10 hover:text-white ${
            collapsed && !mobile ? "justify-center" : ""
          }`}
          title={collapsed && !mobile ? "Log out" : undefined}
        >
          <LogOut className="size-5 shrink-0" aria-hidden />
          {(!collapsed || mobile) && <span>Log out</span>}
        </button>
      </div>
    </div>
  );
}

export default function AdminSidebar({
  open,
  setOpen,
  collapsed,
  setCollapsed,
}: AdminSidebarProps) {
  const { user } = useAuth();

  const logoutUser = async () => {
    const { logout } = await import("@/lib/auth");
    await logout();
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 overflow-hidden lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
            >
              <SidebarContent
                mobile
                setOpen={setOpen}
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                userEmail={user?.email}
                onLogout={() => void logoutUser()}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden overflow-hidden border-r border-white/10 transition-all duration-300 lg:block ${
          collapsed ? "w-20" : "w-72"
        }`}
      >
        <SidebarContent
          setOpen={setOpen}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          userEmail={user?.email}
          onLogout={() => void logoutUser()}
        />
      </aside>
    </>
  );
}
