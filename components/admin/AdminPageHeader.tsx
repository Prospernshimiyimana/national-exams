"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { fadeInUp } from "@/lib/animations";

type AdminPageHeaderProps = {
  title: string;
  description: string;
  eyebrow?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
};

export default function AdminPageHeader({
  title,
  description,
  eyebrow,
  icon: Icon,
  action,
}: AdminPageHeaderProps) {
  return (
    <motion.div
      className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
      variants={fadeInUp}
    >
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <div className="mt-2 flex items-center gap-3">
          {Icon && (
            <span className="flex size-11 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
              <Icon className="size-5" aria-hidden />
            </span>
          )}
          <h1 className="text-3xl font-semibold leading-tight text-slate-950 sm:text-4xl">
            {title}
          </h1>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
          {description}
        </p>
      </div>
      {action && <div className="flex shrink-0 items-center gap-3">{action}</div>}
    </motion.div>
  );
}
