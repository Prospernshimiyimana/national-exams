"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ExternalLink, Trash2, Eye, Calendar, User, FileText } from "lucide-react";
import type { Exam } from "@/types/exam";

interface ExamCardProps {
  exam: Exam;
  onApprove: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
  isApproving?: boolean;
  isDeleting?: boolean;
}

export default function ExamCard({ exam, onApprove, onDelete, isApproving, isDeleting }: ExamCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-900/50"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      
      <div className="relative">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white line-clamp-2">
                {exam.title}
              </h3>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                  <FileText className="size-3.5" />
                  {exam.subject}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                  {exam.year}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                  {exam.level}
                </span>
              </div>
            </div>
            <div className="flex-shrink-0">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                exam.approved
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-900/50 dark:text-emerald-400"
                  : "bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-600/25 dark:bg-amber-900/50 dark:text-amber-400"
              }`}>
                <span className={`size-1.5 rounded-full ${exam.approved ? "bg-emerald-500" : "bg-amber-500"}`} />
                {exam.approved ? "Approved" : "Pending"}
              </span>
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="mb-4 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <User className="size-4" />
            <span className="truncate">Uploaded by: {exam.uploadedBy}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Calendar className="size-4" />
            <span>
              {exam.createdAt 
                ? new Date(exam.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "N/A"
              }
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-4 flex gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <Eye className="size-4" />
            <span>{exam.views} views</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            <FileText className="size-4" />
            <span>{exam.downloads} downloads</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {!exam.approved && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onApprove(exam)}
              disabled={isApproving || isDeleting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isApproving ? (
                <>
                  <div className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Approving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" />
                  Approve
                </>
              )}
            </motion.button>
          )}
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.open(exam.pdfUrl, "_blank", "noopener,noreferrer")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            <ExternalLink className="size-4" />
            View PDF
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onDelete(exam)}
            disabled={isApproving || isDeleting}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 shadow-sm transition-all hover:border-red-300 hover:bg-red-50 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <>
                <div className="size-4 animate-spin rounded-full border-2 border-red-700/30 border-t-red-700" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="size-4" />
                Delete
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
