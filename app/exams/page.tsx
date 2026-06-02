import ExamExplorer from "@/components/ExamExplorer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse Exams",
  description:
    "Browse all Rwanda national exam papers, past papers, and practice materials. Filter by subject, year, and level to find the exams you need.",
  keywords: [
    "Rwanda national exams",
    "Rwanda past papers",
    "Rwanda examination papers",
    "browse exams",
    "Rwanda O Level exams",
    "Rwanda A Level exams",
    "Rwanda exam search",
  ],
  openGraph: {
    title: "Browse Exams | Rwanda Exams Hub",
    description:
      "Browse all Rwanda national exam papers, past papers, and practice materials. Filter by subject, year, and level to find the exams you need.",
    url: "/exams",
  },
};

export default function ExamsPage() {
  return (
    <div className="bg-slate-50">
      <section className="border-b border-slate-200 bg-white py-12 sm:py-14">
        <div className="container-shell">
          <p className="eyebrow">Exam Catalog</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl">
            Browse every approved exam paper.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            View and access all officially approved and verified exams ready for use.
          </p>
        </div>
      </section>
      <ExamExplorer
        eyebrow="Search Section"
        title="Search the full library"
        description="Filter by subject, year, or level and open any approved paper."
      />
    </div>
  );
}
