"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { BookOpen, ChevronDown, Heart, LogOut, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { buttonTap, slideInDown } from "@/lib/animations";
import { useAuth } from "@/components/AuthProvider";
import Button from "@/components/Button";

type NavItem = {
  href: string;
  label: string;
  variant?: "admin";
};

const nav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/exams", label: "Exams" },
  { href: "/upload", label: "Upload" },
  { href: "/admin", label: "Admin", variant: "admin" },
];

function NavLink({
  href,
  label,
  variant,
  onNavigate,
}: NavItem & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isAdmin = variant === "admin";
  const active =
    pathname === href ||
    (href !== "/" && pathname.startsWith(href));

  const base =
    "group relative rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  const textClass = isAdmin
    ? active
      ? "bg-red-50 font-semibold text-red-700 shadow-sm"
      : "font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 hover:shadow-sm"
    : active
      ? "bg-slate-100 text-slate-950 shadow-sm"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 hover:shadow-sm";

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        href={href}
        onClick={onNavigate}
        className={`${base} ${textClass} focus-visible:outline-slate-950`}
      >
        {label}
      </Link>
    </motion.div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, loading } = useAuth();
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleLogout = async () => {
    const { logout } = await import("@/lib/auth");
    await logout();
    if (isMounted.current) {
      setOpen(false);
      setUserMenuOpen(false);
    }
  };

  const getInitials = (email: string | null) => {
    if (!email) return "U";
    const parts = email.split("@")[0].split(".");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return email.slice(0, 2).toUpperCase();
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="container-shell flex h-16 items-center justify-between gap-3">
        <motion.div {...buttonTap}>
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-950 transition hover:text-slate-700 sm:text-base"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm">
              <BookOpen className="size-4" aria-hidden />
            </span>
            <span>Rwanda Exams Hub</span>
          </Link>
        </motion.div>

        <div className="hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            if (item.variant === "admin" && (!user || user.role !== "admin")) {
              return null;
            }
            return <NavLink key={item.href} {...item} />;
          })}
          {user && (
            <NavLink href="/favorites" label="Favorites" />
          )}
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="size-9 animate-pulse rounded-full bg-gray-200" />
              <div className="hidden sm:block">
                <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ) : user ? (
            <div className="relative">
              <motion.button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="ml-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-slate-950 text-xs font-semibold text-white shadow-sm">
                  {getInitials(user.email)}
                </div>
                <div className="hidden text-left sm:block">
                  <div className="flex items-center gap-2">
                    <p className="max-w-44 truncate text-sm font-medium text-slate-900">
                      {user.email}
                    </p>
                    {user.role === "admin" && (
                      <span className="inline-flex items-center rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-700 ring-1 ring-red-100">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
                <ChevronDown
                  className={`size-4 text-slate-500 transition-transform duration-300 ${
                    userMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </motion.button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl shadow-slate-950/10"
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {user.email}
                      </p>
                      {user.role === "admin" && (
                        <span className="mt-1 inline-flex items-center rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-700 ring-1 ring-red-100">
                          Admin
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 transition-all duration-300 hover:bg-red-50 hover:translate-x-1"
                    >
                      <LogOut className="size-4" />
                      Log out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button href="/login" variant="ghost">Login</Button>
              <Button href="/signup">Sign Up</Button>
            </div>
          )}
        </div>

        <motion.button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          {...buttonTap}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="border-t border-slate-100 bg-white/95 backdrop-blur-md md:hidden"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={slideInDown}
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {nav.map((item) => {
                if (item.variant === "admin" && (!user || user.role !== "admin")) {
                  return null;
                }
                return (
                  <NavLink
                    key={item.href}
                    {...item}
                    onNavigate={() => setOpen(false)}
                  />
                );
              })}
              {user && (
                <NavLink
                  href="/favorites"
                  label="Favorites"
                  onNavigate={() => setOpen(false)}
                />
              )}
              {loading ? (
                <div className="py-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                </div>
              ) : user ? (
                <div className="border-b border-slate-100 py-3">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {user.email}
                  </p>
                  {user.role === "admin" && (
                    <span className="mt-1 inline-flex items-center rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-700 ring-1 ring-red-100">
                      Admin
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-1 py-2">
                  <NavLink
                    href="/login"
                    label="Login"
                    onNavigate={() => setOpen(false)}
                  />
                  <NavLink
                    href="/signup"
                    label="Sign Up"
                    onNavigate={() => setOpen(false)}
                  />
                </div>
              )}
              {user && (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  Log out
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
