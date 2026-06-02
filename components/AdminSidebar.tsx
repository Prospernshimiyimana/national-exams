"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  BookOpenCheck,
  ChevronRight,
  LayoutDashboard,
  FileText,
  Clock,
  Upload,
  Settings,
  X,
} from "lucide-react";
import { fadeInUp } from "@/lib/animations";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const navItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/exams", label: "Exams", icon: FileText },
  { href: "/admin/pending", label: "Pending Reviews", icon: Clock },
  { href: "/admin/uploads", label: "Uploads", icon: Upload },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const sidebarVariants = {
  hidden: { x: -288, opacity: 0.8 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    x: -288,
    opacity: 0,
    transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
  },
} satisfies Variants;

function SidebarContent({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5">
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="group flex min-w-0 items-center gap-3 rounded-xl px-2 py-1 transition hover:bg-white/60"
            onClick={onClose}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-white shadow-lg shadow-gray-950/15">
              <BookOpenCheck className="size-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-tight text-gray-950">
                Rwanda Exams Hub
              </span>
              <span className="block text-xs text-gray-500">Admin console</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 md:hidden"
            aria-label="Close sidebar"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-3">
        <motion.ul
          className="space-y-1.5"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 1 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.05, delayChildren: 0.08 },
            },
          }}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <motion.li key={item.href} variants={fadeInUp}>
                <Link
                  href={item.href}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-gray-950 text-white shadow-lg shadow-gray-950/15"
                      : "text-gray-600 hover:bg-white/80 hover:text-gray-950 hover:shadow-sm"
                  }`}
                  onClick={onClose}
                >
                  <item.icon
                    className={`size-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "text-white" : "text-gray-500"
                    }`}
                    aria-hidden
                  />
                  <span className="flex-1 truncate">{item.label}</span>
                  <ChevronRight
                    className={`size-3.5 transition-all duration-200 ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                    }`}
                    aria-hidden
                  />
                </Link>
              </motion.li>
            );
          })}
        </motion.ul>
      </nav>

      <div className="px-4 py-4">
        <div className="rounded-xl border border-white/70 bg-white/65 p-4 shadow-sm backdrop-blur">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-gray-400">
            Review Queue
          </p>
          <p className="mt-2 text-sm font-medium text-gray-900">
            Keep submissions clean, current, and ready for learners.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  return (
    <>
      <motion.aside
        className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-white/70 bg-white/75 shadow-xl shadow-gray-200/60 backdrop-blur-xl md:block"
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <SidebarContent onClose={onClose} />
      </motion.aside>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-gray-950/45 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-white/70 bg-white/90 shadow-2xl shadow-gray-950/20 backdrop-blur-xl md:hidden"
              variants={sidebarVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <SidebarContent onClose={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
