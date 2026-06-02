"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { fadeInUp } from "@/lib/animations";

interface AdminStatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export default function AdminStatsCard({
  title,
  value,
  icon: Icon,
  color,
  trend,
}: AdminStatsCardProps) {
  return (
    <motion.div
      className="surface-card overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5 transition-all duration-300 hover:shadow-lg hover:shadow-slate-950/10"
      variants={fadeInUp}
      whileHover={{ y: -4 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-600">{title}</p>
          <motion.p
            className="mt-2 text-3xl font-bold text-slate-950"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            {value}
          </motion.p>
          {trend && (
            <motion.div
              className="mt-2 flex items-center gap-1 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <span
                className={`font-medium ${
                  trend.isPositive ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {trend.isPositive ? "+" : "-"}{trend.value}%
              </span>
              <span className="text-slate-500">vs last month</span>
            </motion.div>
          )}
        </div>
        <motion.div
          className={`flex size-12 items-center justify-center rounded-xl ${color}`}
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ duration: 0.2 }}
        >
          <Icon className="size-6" />
        </motion.div>
      </div>
    </motion.div>
  );
}
