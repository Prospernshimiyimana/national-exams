"use client";

import { motion } from "framer-motion";
import { Clock, FileText, CheckCircle, Eye } from "lucide-react";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import type { Exam } from "@/types/exam";

interface RecentActivityFeedProps {
  exams: Exam[];
}

export default function RecentActivityFeed({ exams }: RecentActivityFeedProps) {
  if (exams.length === 0) {
    return (
      <motion.div
        className="surface-card overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5"
        variants={fadeInUp}
      >
        <h3 className="mb-4 text-lg font-semibold text-slate-950">Recent Activity</h3>
        <p className="text-sm text-slate-600">No recent activity</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="surface-card overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5"
      variants={fadeInUp}
    >
      <h3 className="mb-4 text-lg font-semibold text-slate-950">Recent Activity</h3>
      <motion.div
        className="space-y-4"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {exams.map((exam, index) => (
          <motion.div
            key={exam.id}
            className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3 transition-colors hover:bg-slate-100"
            variants={fadeInUp}
            custom={index}
          >
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                exam.approved
                  ? "bg-emerald-100 text-emerald-600"
                  : "bg-amber-100 text-amber-600"
              }`}
            >
              {exam.approved ? (
                <CheckCircle className="size-4" />
              ) : (
                <Clock className="size-4" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-950 line-clamp-1">
                {exam.title}
              </p>
              <p className="text-xs text-slate-600">
                {exam.subject} • {exam.year} • {exam.level}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {exam.createdAt ? new Date(exam.createdAt).toLocaleDateString() : "Unknown date"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Eye className="size-3" />
                {exam.views}
              </span>
              <span className="flex items-center gap-1">
                <FileText className="size-3" />
                {exam.downloads}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
