"use client";

import Link from "next/link";
import { BookOpen, Code2, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const linkClass =
  "text-sm text-slate-500 transition-colors hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400";

export default function Footer() {
  return (
    <motion.footer
      className="mt-auto border-t border-slate-200 bg-white text-slate-600"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerContainer}
    >
      <div className="container-shell py-10 sm:py-12">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <motion.div variants={fadeInUp}>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-semibold text-slate-950 transition hover:text-slate-700"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-slate-950 text-white">
                <BookOpen className="size-4" aria-hidden />
              </span>
              Rwanda Exams Hub
            </Link>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-600">
              A clean exam library for Rwanda national papers, built for quick
              search, organized browsing, and reliable access.
            </p>
           
          </motion.div>

          <motion.div variants={fadeInUp}>
            <h3 className="text-xs font-semibold uppercase text-slate-950">
              Platform
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/" className={linkClass}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/exams" className={linkClass}>
                  Browse exams
                </Link>
              </li>
              <li>
                <Link href="/upload" className={linkClass}>
                  Upload
                </Link>
              </li>
            </ul>
          </motion.div>

          <motion.div variants={fadeInUp}>
            <h3 className="text-xs font-semibold uppercase text-slate-950">
              Account
            </h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/login" className={linkClass}>
                  Login
                </Link>
              </li>
              <li>
                <Link href="/signup" className={linkClass}>
                  Create account
                </Link>
              </li>
            </ul>
          </motion.div>
        </div>

        <motion.div
          className="mt-10 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between"
          variants={fadeInUp}
        >
          <span>© 2026 Rwanda Exams Hub. All rights reserved.</span>
          <span>Built for students, teachers, and exam administrators.</span>
        </motion.div>
      </div>
    </motion.footer>
  );
}
