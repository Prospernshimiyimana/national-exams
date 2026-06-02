"use client";

import { Bell, Command, Menu, Search } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type AdminTopbarProps = {
  onMenuClick: () => void;
};

function initials(email?: string | null) {
  return email?.slice(0, 2).toUpperCase() || "AD";
}

export default function AdminTopbar({ onMenuClick }: AdminTopbarProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="size-5" aria-hidden />
          </button>

          <div className="relative hidden w-full max-w-xl sm:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Search exams, users, subjects..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-20 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-950/5"
            />
            <span className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-500 md:inline-flex">
              <Command className="size-3" aria-hidden /> K
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-950"
            aria-label="Notifications"
          >
            <Bell className="size-5" aria-hidden />
            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm">
            <div className="hidden text-right sm:block">
              <p className="max-w-44 truncate text-sm font-semibold text-slate-950">
                {user?.email || "Admin"}
              </p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
            <div className="flex size-9 items-center justify-center rounded-full bg-slate-950 text-xs font-semibold text-white">
              {initials(user?.email)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
