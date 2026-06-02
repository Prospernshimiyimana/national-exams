"use client";

import { CheckCircle2, Eye, FileText, Trash2, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import type { Exam } from "@/types/exam";
import Button from "@/components/Button";

type AdminExamTableProps = {
  exams: Exam[];
  emptyTitle: string;
  emptyDescription: string;
  onApprove?: (exam: Exam) => void;
  onReject?: (exam: Exam) => void;
  onDelete?: (exam: Exam) => void;
  actionKey?: string | null;
};

function StatusBadge({ approved }: { approved: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ring-1 ${
        approved
          ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
          : "bg-amber-50 text-amber-700 ring-amber-100"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${
          approved ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {approved ? "Approved" : "Pending"}
    </span>
  );
}

export default function AdminExamTable({
  exams,
  emptyTitle,
  emptyDescription,
  onApprove,
  onReject,
  onDelete,
  actionKey,
}: AdminExamTableProps) {
  if (exams.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
        <FileText className="mx-auto size-11 text-slate-300" aria-hidden />
        <h2 className="mt-4 text-lg font-semibold text-slate-950">{emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
      <div className="hidden grid-cols-[minmax(260px,1.6fr)_0.8fr_0.5fr_1fr_0.7fr_1.1fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase text-slate-500 lg:grid">
        <span>Title</span>
        <span>Subject</span>
        <span>Year</span>
        <span>Uploaded by</span>
        <span>Status</span>
        <span className="text-right">Actions</span>
      </div>
      <div className="divide-y divide-slate-100">
        {exams.map((exam) => {
          const approveKey = `approve:${exam.id}`;
          const rejectKey = `delete:${exam.id}`;
          return (
            <motion.div
              key={exam.id}
              className="grid gap-4 px-5 py-4 transition hover:bg-slate-50 lg:grid-cols-[minmax(260px,1.6fr)_0.8fr_0.5fr_1fr_0.7fr_1.1fr] lg:items-center"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-950">
                  {exam.title}
                </p>
                <p className="mt-1 text-xs text-slate-500 lg:hidden">
                  {exam.subject} · {exam.year} · {exam.level}
                </p>
              </div>
              <div className="hidden text-sm font-medium text-slate-700 lg:block">
                {exam.subject}
              </div>
              <div className="hidden text-sm text-slate-600 lg:block">{exam.year}</div>
              <div className="min-w-0 text-sm text-slate-600">
                <span className="lg:hidden">Uploaded by </span>
                <span className="break-all">{exam.uploadedBy || "Unknown"}</span>
              </div>
              <div>
                <StatusBadge approved={exam.approved} />
              </div>
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {!exam.approved && onApprove && (
                  <Button
                    type="button"
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600"
                    disabled={Boolean(actionKey)}
                    onClick={() => onApprove(exam)}
                  >
                    <CheckCircle2 className="size-4" aria-hidden />
                    {actionKey === approveKey ? "Approving" : "Approve"}
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => window.open(exam.pdfUrl, "_blank", "noopener,noreferrer")}
                >
                  <Eye className="size-4" aria-hidden />
                  Preview
                </Button>
                {!exam.approved && onReject && (
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    disabled={Boolean(actionKey)}
                    onClick={() => onReject(exam)}
                  >
                    <XCircle className="size-4" aria-hidden />
                    {actionKey === rejectKey ? "Rejecting" : "Reject"}
                  </Button>
                )}
                {onDelete && (
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    disabled={Boolean(actionKey)}
                    onClick={() => onDelete(exam)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                    {actionKey === rejectKey ? "Deleting" : "Delete"}
                  </Button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
