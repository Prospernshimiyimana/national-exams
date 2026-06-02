"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  GraduationCap,
  Loader2,
  Eye,
} from "lucide-react";
import {
  getExamById,
  getRelatedExams,
  incrementExamDownloads,
  incrementExamViews,
} from "@/lib/getExamById";
import type { Exam } from "@/types/exam";
import PDFViewer from "@/components/PDFViewer";
import ShareButton from "@/components/ShareButton";
import Comments from "@/components/Comments";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";

interface ExamDetailClientProps {
  examId: string;
}

export default function ExamDetailClient({ examId }: ExamDetailClientProps) {
  const [exam, setExam] = useState<Exam | null>(null);
  const [related, setRelated] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await Promise.resolve();
      if (!examId) {
        if (!cancelled) {
          setLoading(false);
          setNotFound(true);
        }
        return;
      }

      if (!cancelled) {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setExam(null);
        setRelated([]);
      }

      try {
        const data = await getExamById(examId);
        if (cancelled) return;

        if (!data) {
          setExam(null);
          setRelated([]);
          setNotFound(true);
          return;
        }

        setNotFound(false);
        setExam(data);
        setError(null);
        incrementExamViews(data.id).catch(() => {
          /* Analytics should never block the reader experience. */
        });

        const rel = await getRelatedExams(data);
        if (!cancelled) setRelated(rel);
      } catch (e) {
        if (!cancelled) {
          setExam(null);
          setRelated([]);
          setError(
            e instanceof Error ? e.message : "Could not load this exam."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [examId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="size-10 animate-spin text-gray-400" aria-hidden />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Loading exam…
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/exams"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-950"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to Exams
        </Link>
        <div
          className="mt-8 rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-red-900"
          role="alert"
        >
          <p className="font-semibold">Something went wrong</p>
          <p className="mt-1 text-sm text-red-800/90">{error}</p>
        </div>
      </div>
    );
  }

  if (notFound || !exam) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/exams"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-950"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to Exams
        </Link>
        <div className="mt-10 rounded-xl border border-gray-200 bg-white px-8 py-14 text-center shadow-md">
          <p className="text-lg font-semibold text-gray-950">Exam not found</p>
          <p className="mt-2 text-sm text-gray-600">
            This exam may have been removed or the link is incorrect.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/exams"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-950"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to Exams
      </Link>

      {/* Sticky Action Bar */}
      <motion.div
        className="sticky top-4 z-10 mb-6 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-800/95"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={exam.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              incrementExamViews(exam.id).catch(() => {
                /* best-effort analytics */
              });
            }}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:flex-none sm:min-w-35"
          >
            <ExternalLink className="size-4" aria-hidden />
            View PDF
          </a>
          <a
            href={exam.pdfUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              incrementExamDownloads(exam.id).catch(() => {
                /* best-effort analytics */
              });
            }}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 sm:flex-none sm:min-w-40"
          >
            <Download className="size-4" aria-hidden />
            Download PDF
          </a>
          <ShareButton examId={exam.id} examTitle={exam.title} variant="full" />
        </div>
      </motion.div>

      <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <div className="border-b border-gray-100 bg-gray-50/80 px-6 py-8 sm:px-8 sm:py-10">
          {!exam.approved && (
            <p className="mb-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
              Pending approval
            </p>
          )}
          <h1 className="text-balance text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl md:text-4xl">
            {exam.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-gray-200 sm:text-sm">
              <BookOpen className="size-3.5 text-emerald-600" aria-hidden />
              {exam.subject}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-gray-200 sm:text-sm">
              <Calendar className="size-3.5 text-sky-600" aria-hidden />
              {exam.year}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-700 ring-1 ring-gray-200 sm:text-sm">
              <GraduationCap className="size-3.5 text-violet-600" aria-hidden />
              {exam.level}
            </span>
          </div>
        </div>

        <div className="px-6 py-8 sm:px-8">
          <section className="section-band">
            <div className="container-shell">
              <h2 className="text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Preview
              </h2>
              <div className="mt-3">
                <PDFViewer url={exam.pdfUrl} />
              </div>
            </div>
          </section>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold text-gray-950">Related exams</h2>
          <p className="mt-1 text-sm text-gray-600">
            Same subject or year — quick access to similar papers.
          </p>
          <motion.div
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {related.map((r, index) => (
              <motion.div
                key={r.id}
                variants={fadeInUp}
                custom={index}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <Link
                  href={`/exams/${r.id}`}
                  className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 hover:shadow-md"
                >
                  <h3 className="text-sm font-semibold text-gray-950 line-clamp-2">
                    {r.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
                      <BookOpen className="size-3 text-emerald-600" />
                      {r.subject}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
                      <Calendar className="size-3 text-sky-600" />
                      {r.year}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Eye className="size-3" />
                      {r.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <Download className="size-3" />
                      {r.downloads}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </section>
      )}

      {/* Comments Section */}
      <Comments examId={examId} />
    </div>
  );
}
