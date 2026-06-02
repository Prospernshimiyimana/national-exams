"use client";

import { motion } from "framer-motion";
import { CheckCircle, Clock, FileText, TrendingUp } from "lucide-react";
import { fadeInUp, cardHover } from "@/lib/animations";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  accent: string;
  delay: number;
}

function StatCard({
  title,
  value,
  icon: Icon,
  gradient,
  accent,
  delay,
}: StatCardProps) {
  return (
    <motion.div
      className="group relative overflow-hidden rounded-xl border border-white/70 bg-white/85 p-5 shadow-sm shadow-gray-200/70 backdrop-blur transition-shadow duration-300 hover:shadow-xl hover:shadow-gray-200/80"
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      {...cardHover}
    >
      <div
        className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-br ${gradient} opacity-10 transition-opacity duration-300 group-hover:opacity-[0.16]`}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-gray-950">
            {value}
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-500 ring-1 ring-gray-200">
            <TrendingUp className="size-3.5" aria-hidden />
            Live Firestore data
          </div>
        </div>
        <div className={`rounded-xl p-3 shadow-sm ${accent}`}>
          <Icon className="size-5" />
        </div>
      </div>
    </motion.div>
  );
}

interface AdminStatsCardsProps {
  totalExams: number;
  pendingExams: number;
  approvedExams: number;
}

export default function AdminStatsCards({
  totalExams,
  pendingExams,
  approvedExams,
}: AdminStatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard
        title="Total Exams"
        value={totalExams}
        icon={FileText}
        gradient="from-sky-500 to-cyan-400"
        accent="bg-sky-50 text-sky-700 ring-1 ring-sky-100"
        delay={0}
      />
      <StatCard
        title="Pending Exams"
        value={pendingExams}
        icon={Clock}
        gradient="from-amber-500 to-orange-400"
        accent="bg-amber-50 text-amber-700 ring-1 ring-amber-100"
        delay={0.1}
      />
      <StatCard
        title="Approved Exams"
        value={approvedExams}
        icon={CheckCircle}
        gradient="from-emerald-500 to-green-500"
        accent="bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
        delay={0.2}
      />
    </div>
  );
}
