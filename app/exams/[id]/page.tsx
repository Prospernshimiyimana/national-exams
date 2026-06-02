import { getExamById } from "@/lib/getExamById";
import type { Metadata } from "next";
import ExamDetailClient from "./ExamDetailClient";

interface PageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const exam = await getExamById(params.id);

  if (!exam) {
    return {
      title: "Exam Not Found",
    };
  }

  return {
    title: `${exam.title} - ${exam.subject} ${exam.year}`,
    description: `Download ${exam.title} - ${exam.subject} ${exam.year} ${exam.level} exam paper. Rwanda national past paper with answers for exam preparation.`,
    keywords: [
      exam.title,
      exam.subject,
      exam.year,
      exam.level,
      "Rwanda national exams",
      "Rwanda past papers",
      "Rwanda examination papers",
      "Rwanda exam preparation",
    ],
    openGraph: {
      title: `${exam.title} - ${exam.subject} ${exam.year}`,
      description: `Download ${exam.title} - ${exam.subject} ${exam.year} ${exam.level} exam paper. Rwanda national past paper with answers.`,
      url: `/exams/${params.id}`,
      type: "article",
    },
  };
}

export default async function ExamDetailPage({ params }: PageProps) {
  return <ExamDetailClient examId={params.id} />;
}
