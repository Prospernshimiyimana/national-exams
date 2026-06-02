"use client";

import Image from "next/image";
import { ArrowRight, BookOpen, CheckCircle2, Search, UploadCloud } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Button from "@/components/Button";
import ExamExplorer from "@/components/ExamExplorer";
import { fadeInUp, staggerContainer, floating, viewportConfig } from "@/lib/animations";
import { TrendingExams, MostViewedExams, MostDownloadedExams } from "@/components/TrendingExams";

const metrics = [
  { label: "Approved papers", value: "1000+" },
  { label: "Subjects", value: "50+" },
  { label: "Access", value: "Free" },
] as const;

const workflow = [
  {
    title: "Search quickly",
    description: "Filter exams by subject, year, and level without losing context.",
    icon: Search,
  },
  {
    title: "Open papers",
    description: "Review PDF papers in a focused exam detail view built for reading.",
    icon: BookOpen,
  },
  {
    title: "Contribute safely",
    description: "Authenticated uploads go through the existing Firebase approval flow.",
    icon: UploadCloud,
  },
] as const;

export default function Home() {
  return (
    <div className="bg-slate-50">
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="container-shell grid min-h-[calc(100vh-4rem)] items-center gap-10 py-10 lg:grid-cols-[1fr_0.9fr] lg:py-12">
          <motion.div
            className="max-w-2xl"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.p className="eyebrow" variants={fadeInUp}>
              Rwanda Exams Hub
            </motion.p>
            <motion.h1
              className="mt-4 text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl lg:text-6xl"
              variants={fadeInUp}
            >
              Rwanda national exam papers
            </motion.h1>
            <motion.p
              className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg"
              variants={fadeInUp}
            >
              Browse approved past papers, filter by subject and level, and keep
              the upload workflow intact for teachers and administrators.
            </motion.p>

            <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row" variants={fadeInUp}>
              <Button href="#exams" size="lg">
                Search exams
                <ArrowRight className="size-4" aria-hidden />
              </Button>
              <Button href="/upload" variant="secondary" size="lg">
                Upload paper
                <UploadCloud className="size-4" aria-hidden />
              </Button>
            </motion.div>

            <motion.dl
              className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 shadow-sm"
              variants={fadeInUp}
            >
              {metrics.map((metric) => (
                <div key={metric.label} className="px-4 py-4 transition-all duration-300 hover:bg-slate-100">
                  <dt className="text-xs font-medium text-slate-500">{metric.label}</dt>
                  <dd className="mt-1 text-xl font-semibold text-slate-950">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          <motion.div
            className="relative hidden lg:block"
            initial="initial"
            animate="animate"
            variants={floating}
          >
            <motion.div
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-2xl shadow-slate-950/12 transition-shadow duration-300 hover:shadow-slate-950/20"
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <Image
                src="/hero-exam.png"
                alt="Students preparing with Rwanda national exam materials"
                width={980}
                height={620}
                priority
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 border-t border-white/40 bg-white/95 p-4 backdrop-blur">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Exam library preview
                    </p>
                    <p className="text-xs text-slate-600">
                      Search, filter, open, and upload from one interface.
                    </p>
                  </div>
                  <motion.span
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    Live
                  </motion.span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="bg-slate-50 py-12 sm:py-14">
        <div className="container-shell">
          <motion.div
            className="grid gap-4 md:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={viewportConfig}
            variants={staggerContainer}
          >
            {workflow.map(({ title, description, icon: Icon }, index) => (
              <motion.div
                key={title}
                className="surface-card p-5 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-slate-950/10"
                variants={fadeInUp}
                custom={index}
                whileHover={{ y: -4 }}
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-slate-950 text-white transition-transform duration-300 hover:scale-110">
                  <Icon className="size-5" aria-hidden />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <TrendingExams />
      <MostViewedExams />
      <MostDownloadedExams />

      <ExamExplorer
        eyebrow="Search Section"
        title="Browse approved exams"
        description="Use the same Firebase-backed exam data with a cleaner SaaS-level search and grid experience."
        limit={6}
        showViewAll
      />
    </div>
  );
}
