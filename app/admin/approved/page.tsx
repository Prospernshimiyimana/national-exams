"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Filter, Loader2, RefreshCw, Search } from "lucide-react";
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

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-950/5";

export default function ApprovedExamsPage() {
  const { success, error: toastError } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionKey, setActionKey] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [filterLevel, setFilterLevel] = useState("");

  const approvedExams = useMemo(
    () => exams.filter((exam) => exam.approved),
    [exams]
  );

  const subjects = useMemo(
    () => Array.from(new Set(approvedExams.map((exam) => exam.subject))).sort(),
    [approvedExams]
  );
  const years = useMemo(
    () => Array.from(new Set(approvedExams.map((exam) => exam.year))).sort(),
    [approvedExams]
  );
  const levels = useMemo(
    () => Array.from(new Set(approvedExams.map((exam) => exam.level))).sort(),
    [approvedExams]
  );

  const filteredExams = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return approvedExams.filter((exam) => {
      const matchesSearch =
        !query ||
        exam.title.toLowerCase().includes(query) ||
        exam.subject.toLowerCase().includes(query) ||
        exam.level.toLowerCase().includes(query);
      const matchesSubject = !filterSubject || exam.subject === filterSubject;
      const matchesYear = !filterYear || exam.year === filterYear;
      const matchesLevel = !filterLevel || exam.level === filterLevel;
      return matchesSearch && matchesSubject && matchesYear && matchesLevel;
    });
  }, [approvedExams, filterLevel, filterSubject, filterYear, searchQuery]);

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

  const clearFilters = () => {
    setSearchQuery("");
    setFilterSubject("");
    setFilterYear("");
    setFilterLevel("");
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
      success("Exam deleted successfully.");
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
            eyebrow="Catalog"
            title="Approved exams"
            description={`${approvedExams.length} approved exam${
              approvedExams.length === 1 ? "" : "s"
            } currently visible in the public library.`}
            icon={CheckCircle2}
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

          <motion.section
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            variants={fadeInUp}
          >
            <div className="mb-4 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <Filter className="size-4" aria-hidden />
              </div>
              <h2 className="text-sm font-semibold text-slate-950">Filters</h2>
              <span className="ml-auto text-xs font-medium text-slate-500">
                {filteredExams.length} shown
              </span>
            </div>
            <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search approved exams..."
                  className={`${inputClass} pl-10`}
                />
              </div>
              <select
                value={filterSubject}
                onChange={(event) => setFilterSubject(event.target.value)}
                className={inputClass}
              >
                <option value="">All subjects</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              <select
                value={filterYear}
                onChange={(event) => setFilterYear(event.target.value)}
                className={inputClass}
              >
                <option value="">All years</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <select
                value={filterLevel}
                onChange={(event) => setFilterLevel(event.target.value)}
                className={inputClass}
              >
                <option value="">All levels</option>
                {levels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              <Button type="button" variant="ghost" onClick={clearFilters}>
                Clear
              </Button>
            </div>
          </motion.section>

          <motion.section variants={fadeInUp}>
            {loading ? (
              <TableSkeleton rows={7} />
            ) : (
              <AdminExamTable
                exams={filteredExams}
                emptyTitle="No approved exams found"
                emptyDescription="Try clearing filters, or approve pending exams to publish them in the public catalog."
                onDelete={setDeleteTarget}
                actionKey={actionKey}
              />
            )}
          </motion.section>
        </motion.div>

        <Modal
          open={Boolean(deleteTarget)}
          title="Delete approved exam?"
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
                {actionKey ? "Deleting..." : "Delete exam"}
              </Button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
    </RequireAuth>
  );
}
