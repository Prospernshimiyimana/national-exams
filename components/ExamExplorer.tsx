"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Filter, Loader2, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import ExamCard from "@/components/ExamCard";
import SearchBar from "@/components/SearchBar";
import Button from "@/components/Button";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import type { Exam } from "@/types/exam";

type ExamExplorerProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  limit?: number;
  showViewAll?: boolean;
};

function uniqueValues(exams: Exam[], key: "subject" | "year" | "level") {
  return Array.from(new Set(exams.map((exam) => exam[key]))).sort();
}

const selectClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 shadow-sm outline-none transition-all duration-300 hover:border-slate-300 focus:border-slate-400 focus:ring-4 focus:ring-slate-950/5";

export default function ExamExplorer({
  eyebrow = "Exam Library",
  title = "Find the paper you need",
  description = "Search approved papers by title, subject, year, and level.",
  limit,
  showViewAll = false,
}: ExamExplorerProps) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [year, setYear] = useState("");
  const [level, setLevel] = useState("");

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let active = true;

    const setupListener = async () => {
      try {
        const { watchApprovedExams } = await import("@/lib/getExams");
        unsubscribe = watchApprovedExams(
          (data) => {
            if (active) {
              setExams(data);
              setLoading(false);
              setError(null);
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
            loadError instanceof Error ? loadError.message : "Could not load exams."
          );
          setLoading(false);
        }
      }
    };

    setupListener();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const subjects = useMemo(() => uniqueValues(exams, "subject"), [exams]);
  const years = useMemo(() => uniqueValues(exams, "year"), [exams]);
  const levels = useMemo(() => uniqueValues(exams, "level"), [exams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exams.filter((exam) => {
      if (subject && exam.subject !== subject) return false;
      if (year && exam.year !== year) return false;
      if (level && exam.level !== level) return false;
      if (!q) return true;
      const blob = `${exam.title} ${exam.subject} ${exam.year} ${exam.level}`.toLowerCase();
      return blob.includes(q);
    });
  }, [exams, query, subject, year, level]);

  const visibleExams = typeof limit === "number" ? filtered.slice(0, limit) : filtered;
  const hasFilters = Boolean(query || subject || year || level);

  const clearFilters = () => {
    setQuery("");
    setSubject("");
    setYear("");
    setLevel("");
  };

  return (
    <section className="section-band" id="exams">
      <div className="container-shell">
        <motion.div
          className="section-heading"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeInUp}
        >
          <p className="eyebrow">{eyebrow}</p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold text-slate-950 sm:text-4xl">
                {title}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                {description}
              </p>
            </div>
            {showViewAll && (
              <Button href="/exams" variant="secondary">
                View full library
              </Button>
            )}
          </div>
        </motion.div>

        <motion.div
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5 sm:p-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeInUp}
        >
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <motion.div
              className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 transition hover:bg-emerald-100"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              <Filter className="size-4" aria-hidden />
            </motion.div>
            <p className="text-sm font-semibold text-slate-950">Search and filters</p>
            <motion.span
              className="ml-auto inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              {filtered.length} result{filtered.length === 1 ? "" : "s"}
            </motion.span>
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
            <SearchBar value={query} onChange={setQuery} />
            <label className="sr-only" htmlFor="filter-subject">
              Subject
            </label>
            <select
              id="filter-subject"
              className={selectClass}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            >
              <option value="">All subjects</option>
              {subjects.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="filter-year">
              Year
            </label>
            <select
              id="filter-year"
              className={selectClass}
              value={year}
              onChange={(event) => setYear(event.target.value)}
            >
              <option value="">All years</option>
              {years.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="filter-level">
              Level
            </label>
            <select
              id="filter-level"
              className={selectClass}
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="">All levels</option>
              {levels.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ duration: 0.2 }}>
              <Button
                type="button"
                variant="ghost"
                className="lg:w-11 lg:px-0"
                onClick={clearFilters}
                disabled={!hasFilters}
                aria-label="Clear filters"
              >
                <RotateCcw className="size-4" aria-hidden />
                <span className="lg:sr-only">Clear</span>
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-8 animate-spin text-slate-400" aria-hidden />
          </div>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 px-8 py-8 text-center text-red-900 shadow-sm">
            <p className="font-semibold">Could not load exams</p>
            <p className="mt-2 text-sm">{error}</p>
          </div>
        ) : visibleExams.length === 0 ? (
          <motion.div
            className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center shadow-sm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="mx-auto size-12 text-slate-300"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ duration: 0.3 }}
            >
              <BookOpen className="size-full" aria-hidden />
            </motion.div>
            <p className="mt-4 text-lg font-semibold text-slate-950">No exams match</p>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing filters or searching for another subject.
            </p>
            {hasFilters && (
              <motion.div
                className="mt-6"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Button type="button" variant="secondary" onClick={clearFilters}>
                  Clear all filters
                </Button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.ul
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Exam results"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {visibleExams.map((exam) => (
              <motion.li key={exam.id} className="min-w-0" variants={fadeInUp}>
                <ExamCard exam={exam} />
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  );
}
