"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Eye, Download } from "lucide-react";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { getTrendingExams, getMostViewedExams, getMostDownloadedExams } from "@/lib/trending";
import type { Exam } from "@/types/exam";
import ExamCard from "@/components/ExamCard";
import { ExamCardSkeleton } from "@/components/admin/AdminLoadingSkeleton";

type SectionType = "trending" | "mostViewed" | "mostDownloaded";

interface TrendingSectionProps {
  type: SectionType;
  title: string;
  icon: React.ReactNode;
  limit?: number;
}

export default function TrendingSection({ type, title, icon, limit = 8 }: TrendingSectionProps) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      setLoading(true);
      try {
        let data: Exam[];
        switch (type) {
          case "trending":
            data = await getTrendingExams(limit);
            break;
          case "mostViewed":
            data = await getMostViewedExams(limit);
            break;
          case "mostDownloaded":
            data = await getMostDownloadedExams(limit);
            break;
          default:
            data = [];
        }
        setExams(data);
      } catch (error) {
        console.error(`Error fetching ${type} exams:`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, [type, limit]);

  if (loading) {
    return (
      <section className="py-12 sm:py-16">
        <div className="container-shell">
          <div className="mb-8 flex items-center gap-3">
            {icon}
            <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">{title}</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ExamCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (exams.length === 0) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="container-shell">
        <motion.div
          className="mb-8 flex items-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {icon}
          <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">{title}</h2>
        </motion.div>

        <motion.div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {exams.map((exam, index) => (
            <motion.div key={exam.id} variants={fadeInUp} custom={index}>
              <ExamCard exam={exam} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// Specific section components for convenience
export function TrendingExams() {
  return (
    <TrendingSection
      type="trending"
      title="🔥 Trending Exams"
      icon={<TrendingUp className="size-8 text-orange-500" />}
      limit={8}
    />
  );
}

export function MostViewedExams() {
  return (
    <TrendingSection
      type="mostViewed"
      title="👀 Most Viewed"
      icon={<Eye className="size-8 text-blue-500" />}
      limit={8}
    />
  );
}

export function MostDownloadedExams() {
  return (
    <TrendingSection
      type="mostDownloaded"
      title="📥 Most Downloaded"
      icon={<Download className="size-8 text-green-500" />}
      limit={8}
    />
  );
}
