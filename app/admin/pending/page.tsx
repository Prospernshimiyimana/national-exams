"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, Loader2, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import type { Exam } from "@/types/exam";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminExamTable from "@/components/admin/AdminExamTable";
import { TableSkeleton } from "@/components/admin/AdminLoadingSkeleton";
import RequireAuth from "@/components/RequireAuth";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { useToast } from "@/components/ToastProvider";

export default function AdminPendingPage() {
  const { success, error: toastError } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionKey, setActionKey] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Exam | null>(null);

  const pendingExams = exams.filter((exam) => !exam.approved);

  const loadExams = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const { getAllExams } = await import("@/lib/getExams");
      setExams(await getAllExams());
    } catch (loadError) {
      toastError(
        loadError instanceof Error ? loadError.message : "Could not load exams."
      );
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  }, [toastError]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let active = true;

    (async () => {
      try {
        const { watchAllExams } = await import("@/lib/getExams");
        unsubscribe = watchAllExams(
          (data) => {
            if (active) {
              setExams(data);
              setLoading(false);
            }
          },
          (snapshotError) => {
            if (active) {
              toastError(snapshotError.message);
              setLoading(false);
            }
          }
        );
      } catch (loadError) {
        if (active) {
          toastError(
            loadError instanceof Error ? loadError.message : "Could not load exams."
          );
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [toastError]);

  const handleApprove = async (exam: Exam) => {
    const key = `approve:${exam.id}`;
    setActionKey(key);
    const { setExamApproved } = await import("@/lib/setExamApproved");
    const result = await setExamApproved(exam.id, true);
    setActionKey(null);

    if (!result.success) {
      toastError(result.error);
      await loadExams(true);
    } else {
      success("Exam approved successfully.");
    }
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    const key = `delete:${rejectTarget.id}`;
    setActionKey(key);
    const { deleteExam } = await import("@/lib/deleteExam");
    const result = await deleteExam(rejectTarget.id);
    setActionKey(null);
    setRejectTarget(null);

    if (!result.success) {
      toastError(result.error);
      await loadExams(true);
    } else {
      success("Exam rejected successfully.");
    }
  };

  return (
    <RequireAuth role="admin">
      <AdminLayout>
        <motion.div
          className="space-y-8"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <AdminPageHeader
            eyebrow="Moderation"
            title="Pending exams"
            description={`${pendingExams.length} exam${
              pendingExams.length === 1 ? "" : "s"
            } waiting for review, PDF preview, and approval.`}
            icon={Clock}
            action={
              <Button
                type="button"
                variant="secondary"
                onClick={() => void loadExams(true)}
                disabled={loading || refreshing}
              >
                {refreshing ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <RefreshCw className="size-4" aria-hidden />
                )}
                Refresh
              </Button>
            }
          />

          <motion.section variants={fadeInUp}>
            {loading ? (
              <TableSkeleton rows={7} />
            ) : (
              <AdminExamTable
                exams={pendingExams}
                emptyTitle="No pending exams"
                emptyDescription="Every submitted exam has been reviewed. New uploads will appear here automatically."
                onApprove={handleApprove}
                onReject={setRejectTarget}
                actionKey={actionKey}
              />
            )}
          </motion.section>
        </motion.div>

        <Modal
          open={Boolean(rejectTarget)}
          title="Reject exam?"
          description="Rejecting removes this exam document from Firestore. The PDF file is not automatically removed from Storage."
          onClose={() => setRejectTarget(null)}
        >
          <div className="space-y-5">
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
              {rejectTarget?.title}
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => void confirmReject()}
                disabled={Boolean(actionKey)}
              >
                {actionKey ? "Rejecting..." : "Reject exam"}
              </Button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
    </RequireAuth>
  );
}
