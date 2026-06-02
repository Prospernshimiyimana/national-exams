"use client";

import { ArrowRight, BookOpen, Calendar, Download, GraduationCap, Heart, Eye, TrendingUp } from "lucide-react";
import type { Exam } from "@/types/exam";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations";
import Button from "@/components/Button";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/components/AuthProvider";
import { isExamSaved } from "@/lib/favorites";
import { useState, useEffect } from "react";
import ShareButton from "@/components/ShareButton";
import { isTrendingExam } from "@/lib/trending";

type ExamCardProps = {
  exam: Exam;
};

export default function ExamCard({ exam }: ExamCardProps) {
  const { toggleFavorite } = useFavorites();
  const { user } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const checkFavorite = async () => {
      if (user) {
        const saved = await isExamSaved(user.uid, exam.id);
        setIsFavorited(saved);
      }
    };
    checkFavorite();
  }, [exam.id, user]);

  const handleFavoriteToggle = async () => {
    if (!user) return;
    setIsAnimating(true);
    const success = await toggleFavorite(exam);
    if (success) {
      setIsFavorited(!isFavorited);
    }
    setTimeout(() => setIsAnimating(false), 300);
  };

  const isTrending = isTrendingExam(exam);

  return (
    <motion.article
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5 transition-all duration-300 hover:scale-[1.02] hover:border-slate-300 hover:shadow-xl hover:shadow-slate-950/10"
      variants={fadeInUp}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="flex-1">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {isTrending && (
              <motion.span
                className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 ring-1 ring-orange-100"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <TrendingUp className="size-3" />
                Trending
              </motion.span>
            )}
            <motion.span
              className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              Approved
            </motion.span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">{exam.year}</span>
            <ShareButton examId={exam.id} examTitle={exam.title} variant="icon" size="sm" />
            <motion.button
              type="button"
              onClick={handleFavoriteToggle}
              className="flex size-8 items-center justify-center rounded-lg transition hover:bg-slate-100"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.2 }}
              aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
            >
              <motion.div
                animate={{
                  scale: isAnimating ? [1, 1.3, 1] : 1,
                  rotate: isAnimating ? [0, -10, 10, 0] : 0,
                }}
                transition={{ duration: 0.3 }}
              >
                <Heart
                  className={`size-4 transition-colors duration-300 ${
                    isFavorited ? "fill-red-500 text-red-500" : "text-slate-400"
                  }`}
                  aria-hidden
                />
              </motion.div>
            </motion.button>
          </div>
        </div>

        <h2 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-950">
          {exam.title}
        </h2>

        <dl className="mt-5 grid gap-3 text-sm text-slate-600">
          <div className="flex items-start gap-3">
            <dt className="sr-only">Subject</dt>
            <dd className="flex min-w-0 flex-1 items-start gap-2">
              <motion.span
                className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 ring-1 ring-slate-200 transition group-hover:bg-emerald-50 group-hover:text-emerald-700 group-hover:ring-emerald-100"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <BookOpen className="size-4" aria-hidden />
              </motion.span>
              <span className="min-w-0 pt-1">
                <span className="block text-xs font-medium uppercase text-slate-500">
                  Subject
                </span>
                <span className="font-medium text-slate-900">{exam.subject}</span>
              </span>
            </dd>
          </div>

          <div className="flex items-start gap-3">
            <dt className="sr-only">Year</dt>
            <dd className="flex min-w-0 flex-1 items-start gap-2">
              <motion.span
                className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 ring-1 ring-slate-200 transition group-hover:bg-sky-50 group-hover:text-sky-700 group-hover:ring-sky-100"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <Calendar className="size-4" aria-hidden />
              </motion.span>
              <span className="min-w-0 pt-1">
                <span className="block text-xs font-medium uppercase text-slate-500">
                  Year
                </span>
                <span className="font-medium text-slate-900">{exam.year}</span>
              </span>
            </dd>
          </div>

          <div className="flex items-start gap-3">
            <dt className="sr-only">Level</dt>
            <dd className="flex min-w-0 flex-1 items-start gap-2">
              <motion.span
                className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 ring-1 ring-slate-200 transition group-hover:bg-amber-50 group-hover:text-amber-700 group-hover:ring-amber-100"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <GraduationCap className="size-4" aria-hidden />
              </motion.span>
              <span className="min-w-0 pt-1">
                <span className="block text-xs font-medium uppercase text-slate-500">
                  Level
                </span>
                <span className="font-medium text-slate-900">{exam.level}</span>
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex items-center gap-4">
          <motion.span
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition group-hover:text-slate-700"
            whileHover={{ x: 2 }}
            transition={{ duration: 0.2 }}
          >
            <Eye className="size-3.5" aria-hidden />
            {exam.views}
          </motion.span>
          <motion.span
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition group-hover:text-slate-700"
            whileHover={{ x: 2 }}
            transition={{ duration: 0.2 }}
          >
            <Download className="size-3.5" aria-hidden />
            {exam.downloads}
          </motion.span>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ duration: 0.2 }}>
          <Button href={`/exams/${exam.id}`} size="sm">
            Open
            <ArrowRight className="size-4" aria-hidden />
          </Button>
        </motion.div>
      </div>
    </motion.article>
  );
}
