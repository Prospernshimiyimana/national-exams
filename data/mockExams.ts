import type { Exam } from "@/types/exam";

/** Sample PDF for demo UI only (no backend). */
const DEMO_PDF =
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

const mockDefaults = {
  createdAt: null,
  uploadedBy: "demo",
  views: 0,
  downloads: 0,
};

export const MOCK_EXAMS: Exam[] = [
  {
    ...mockDefaults,
    id: "1",
    title: "Mathematics Paper 3 — National Examination",
    subject: "Mathematics",
    year: "2024",
    level: "S6",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "2",
    title: "Physics Advanced Level",
    subject: "Physics",
    year: "2024",
    level: "S6",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "3",
    title: "English Language Paper 2",
    subject: "English",
    year: "2023",
    level: "S5",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "4",
    title: "Chemistry Paper 1",
    subject: "Chemistry",
    year: "2023",
    level: "S6",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "5",
    title: "Biology National Exam",
    subject: "Biology",
    year: "2022",
    level: "S6",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "6",
    title: "History Paper 2 — Essay",
    subject: "History",
    year: "2022",
    level: "S5",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "7",
    title: "Geography Skills Assessment",
    subject: "Geography",
    year: "2024",
    level: "S4",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "8",
    title: "Economics Paper 1",
    subject: "Economics",
    year: "2023",
    level: "S6",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
  {
    ...mockDefaults,
    id: "9",
    title: "Computer Science Practical",
    subject: "Computer Science",
    year: "2024",
    level: "S5",
    pdfUrl: DEMO_PDF,
    approved: true,
  },
];

export function uniqueSubjects(exams: Exam[]): string[] {
  return [...new Set(exams.map((e) => e.subject))].sort((a, b) =>
    a.localeCompare(b)
  );
}

export function uniqueYears(exams: Exam[]): string[] {
  return [...new Set(exams.map((e) => e.year))].sort((a, b) => {
    const na = Number.parseInt(a, 10);
    const nb = Number.parseInt(b, 10);
    if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) {
      return nb - na;
    }
    return b.localeCompare(a);
  });
}

export function uniqueLevels(exams: Exam[]): string[] {
  return [...new Set(exams.map((e) => e.level))].sort((a, b) =>
    a.localeCompare(b)
  );
}
