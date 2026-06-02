"use client";

import { Bell, Menu, Search } from "lucide-react";
import { motion } from "framer-motion";

interface AdminHeaderProps {
  onMenuClick: () => void;
  title: string;
}

export default function AdminHeader({ onMenuClick, title }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/75 backdrop-blur-xl">
      <div className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <motion.button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 md:hidden"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Open sidebar"
        >
          <Menu className="size-5" aria-hidden />
        </motion.button>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-gray-400">
            Admin
          </p>
          <h1 className="truncate text-xl font-semibold tracking-tight text-gray-950">
            {title}
          </h1>
        </div>

        <div className="hidden min-w-56 max-w-sm flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-white/80 px-3 py-2 text-sm text-gray-500 shadow-sm lg:flex">
          <Search className="size-4" aria-hidden />
          <span>Search exams, subjects, years</span>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            className="hidden rounded-xl border border-gray-200 bg-white p-2 text-gray-600 shadow-sm transition hover:border-gray-300 hover:text-gray-950 sm:inline-flex"
            whileHover={{ y: -1, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            aria-label="Notifications"
          >
            <Bell className="size-4" aria-hidden />
          </motion.button>
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-1.5 shadow-sm">
            <div className="flex size-7 items-center justify-center rounded-lg bg-gray-950 text-xs font-semibold text-white">
              RH
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-4 text-gray-900">
                Admin
              </p>
              <p className="text-xs text-gray-500">Control panel</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
