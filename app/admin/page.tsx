"use client";

import { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, Loader2, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import type { Exam } from "@/types/exam";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminStatsCards from "@/components/admin/AdminStatsCards";
import AdminExamTable from "@/components/admin/AdminExamTable";
import { StatCardSkeleton, TableSkeleton } from "@/components/admin/AdminLoadingSkeleton";
import RequireAuth from "@/components/RequireAuth";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import { useAuth } from "@/components/AuthProvider";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { useToast } from "@/components/ToastProvider";

export default function AdminPage() {
  const { success, error: toastError } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionKey, setActionKey] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);

  const pendingExams = exams.filter((exam) => !exam.approved);
  const approvedExams = exams.filter((exam) => exam.approved);
  const recentExams = [...pendingExams, ...approvedExams].slice(0, 8);

  const loadUsersCount = useCallback(async () => {
    if (authLoading || user?.role !== "admin") return;

    try {
      const { getAllUsers } = await import("@/lib/admin/users");
      const users = await getAllUsers();
      setTotalUsers(users.length);
    } catch {
      setTotalUsers(0);
    }
  }, [authLoading, user?.role]);

  const loadExams = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const { getAllExams } = await import("@/lib/getExams");
      setExams(await getAllExams());
      await loadUsersCount();
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load dashboard data."
      );
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  }, [loadUsersCount]);

  useEffect(() => {
    if (authLoading) return;

    if (user?.role !== "admin") {
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let active = true;

    (async () => {
      try {
        const { watchAllExams } = await import("@/lib/getExams");
        unsubscribe = watchAllExams(
          (data) => {
            if (active) {
              setExams(data);
              setError(null);
              setLoading(false);
              void loadUsersCount();
            }
          },
          (snapshotError) => {
            if (active) {
              setError(snapshotError.message);
              setLoading(false);
            }
          }
        );
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load dashboard data."
          );
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [authLoading, loadUsersCount, user?.role]);

  const handleApprove = async (exam: Exam) => {
    if (exam.approved) return;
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

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const key = `delete:${deleteTarget.id}`;
    setActionKey(key);
    const { deleteExam } = await import("@/lib/deleteExam");
    const result = await deleteExam(deleteTarget.id);
    setActionKey(null);
    setDeleteTarget(null);

    if (!result.success) {
      toastError(result.error);
      await loadExams(true);
    } else {
      success("Exam removed successfully.");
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
            eyebrow="Admin Dashboard"
            title="Command center"
            description="Monitor catalog health, moderate submissions, and manage access for Rwanda Exams Hub."
            icon={LayoutDashboard}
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

          {error && (
            <motion.div
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              role="alert"
              variants={fadeInUp}
            >
              {error}
            </motion.div>
          )}

          <motion.section variants={fadeInUp}>
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <StatCardSkeleton key={item} />
                ))}
              </div>
            ) : (
              <AdminStatsCards
                totalExams={exams.length}
                pendingExams={pendingExams.length}
                approvedExams={approvedExams.length}
                totalUsers={totalUsers}
              />
            )}
          </motion.section>

          <motion.section className="space-y-4" variants={fadeInUp}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">
                  Moderation queue
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Review recent submissions, approve papers, or reject invalid uploads.
                </p>
              </div>
              <Button href="/admin/pending" variant="secondary">
                View all pending
              </Button>
            </div>
            {loading ? (
              <TableSkeleton rows={6} />
            ) : (
              <AdminExamTable
                exams={recentExams}
                emptyTitle="No exams yet"
                emptyDescription="Uploaded exams will appear here for moderation and catalog management."
                onApprove={handleApprove}
                onReject={setDeleteTarget}
                onDelete={undefined}
                actionKey={actionKey}
              />
            )}
          </motion.section>
        </motion.div>

        <Modal
          open={Boolean(deleteTarget)}
          title="Reject exam?"
          description="This removes the exam document from Firestore. The PDF file is not automatically removed from Storage."
          onClose={() => setDeleteTarget(null)}
        >
          <div className="space-y-5">
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
              {deleteTarget?.title}
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => void confirmDelete()}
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
