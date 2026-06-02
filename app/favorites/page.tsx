"use client";

import { motion } from "framer-motion";
import { Heart, BookOpen } from "lucide-react";
import RequireAuth from "@/components/RequireAuth";
import { useFavorites } from "@/hooks/useFavorites";
import ExamCard from "@/components/ExamCard";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { ExamCardSkeleton } from "@/components/admin/AdminLoadingSkeleton";

export default function FavoritesPage() {
  const { favorites, loading, error } = useFavorites();

  return (
    <RequireAuth>
      <div className="bg-slate-50 min-h-screen">
        <section className="border-b border-slate-200 bg-white">
          <div className="container-shell py-10 sm:py-12">
            <motion.div
              className="section-heading"
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
            >
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100">
                  <Heart className="size-6" fill="currentColor" />
                </div>
                <div>
                  <p className="eyebrow">My Favorites</p>
                  <h1 className="mt-3 text-3xl font-semibold text-slate-950 sm:text-4xl">
                    Saved Exams
                  </h1>
                </div>
              </div>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
                Access your favorite exam papers in one place. Quickly find and review the exams you've saved for later.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="section-band">
          <div className="container-shell">
            {loading ? (
              <motion.div
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <ExamCardSkeleton key={i} />
                ))}
              </motion.div>
            ) : error ? (
              <motion.div
                className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-8 py-12 text-center text-red-900 shadow-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Heart className="mx-auto size-12 text-red-400" />
                <p className="mt-4 text-lg font-semibold">Could not load favorites</p>
                <p className="mt-2 text-sm">{error}</p>
              </motion.div>
            ) : favorites.length === 0 ? (
              <motion.div
                className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-16 text-center shadow-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  className="mx-auto size-16 text-slate-300"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <Heart className="size-full" />
                </motion.div>
                <p className="mt-4 text-lg font-semibold text-slate-950">No favorites yet</p>
                <p className="mt-2 text-sm text-slate-600">
                  Start saving exams by clicking the heart icon on any exam card.
                </p>
              </motion.div>
            ) : (
              <>
                <motion.p
                  className="mb-6 text-sm text-slate-600"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  Showing {favorites.length} favorite{favorites.length === 1 ? "" : "s"}
                </motion.p>
                <motion.ul
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                  aria-label="Favorite exams"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                >
                  {favorites.map((exam) => (
                    <motion.li key={exam.id} className="min-w-0" variants={fadeInUp}>
                      <ExamCard exam={exam} />
                    </motion.li>
                  ))}
                </motion.ul>
              </>
            )}
          </div>
        </section>
      </div>
    </RequireAuth>
  );
}
