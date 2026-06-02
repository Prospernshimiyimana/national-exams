"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock, Download, Eye, FileText, Users } from "lucide-react";

type Stat = {
  title: string;
  value: number;
  helper: string;
  gradient: string;
  icon: React.ReactNode;
};

type AdminStatsCardsProps = {
  totalExams: number;
  pendingExams: number;
  approvedExams: number;
  totalUsers?: number;
  totalViews?: number;
  totalDownloads?: number;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en").format(value);
}

function StatCard({ stat }: { stat: Stat }) {
  return (
    <motion.div
      className="group relative min-h-36 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5 transition-all duration-300 hover:shadow-xl hover:shadow-slate-950/10"
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${stat.gradient}`}
      />
      <motion.div
        className={`absolute -right-10 -top-10 size-28 rounded-full bg-gradient-to-br ${stat.gradient} opacity-10 transition group-hover:scale-125 group-hover:opacity-15`}
        transition={{ duration: 0.3 }}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{stat.title}</p>
          <motion.p
            key={stat.value}
            className="mt-3 text-3xl font-semibold text-slate-950"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {formatNumber(stat.value)}
          </motion.p>
          <p className="mt-3 text-xs font-medium text-slate-500">{stat.helper}</p>
        </div>
        <motion.div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg shadow-slate-950/10 transition group-hover:scale-110 group-hover:rotate-3`}
          whileHover={{ rotate: 6 }}
          transition={{ duration: 0.3 }}
        >
          {stat.icon}
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function AdminStatsCards({
  totalExams,
  pendingExams,
  approvedExams,
  totalUsers = 0,
  totalViews,
  totalDownloads,
}: AdminStatsCardsProps) {
  const stats: Stat[] = [
    {
      title: "Total Exams",
      value: totalExams,
      helper: "All records in the catalog",
      gradient: "from-slate-800 to-slate-950",
      icon: <FileText className="size-5" aria-hidden />,
    },
    {
      title: "Pending Exams",
      value: pendingExams,
      helper: "Waiting for moderation",
      gradient: "from-amber-500 to-orange-600",
      icon: <Clock className="size-5" aria-hidden />,
    },
    {
      title: "Approved Exams",
      value: approvedExams,
      helper: "Visible in public search",
      gradient: "from-emerald-500 to-teal-600",
      icon: <CheckCircle2 className="size-5" aria-hidden />,
    },
    {
      title: "Total Users",
      value: totalUsers,
      helper: "Registered accounts",
      gradient: "from-blue-500 to-indigo-600",
      icon: <Users className="size-5" aria-hidden />,
    },
  ];

  if (typeof totalViews === "number") {
    stats.push({
      title: "Total Views",
      value: totalViews,
      helper: "Paper preview activity",
      gradient: "from-cyan-500 to-blue-600",
      icon: <Eye className="size-5" aria-hidden />,
    });
  }

  if (typeof totalDownloads === "number") {
    stats.push({
      title: "Downloads",
      value: totalDownloads,
      helper: "PDF download activity",
      gradient: "from-rose-500 to-red-600",
      icon: <Download className="size-5" aria-hidden />,
    });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}
