/**
 * Exam record as read from Firestore (document id is the canonical `id`).
 */
export type Exam = {
  id: string;
  title: string;
  subject: string;
  year: string;
  level: string;
  pdfUrl: string;
  approved: boolean;
  createdAt: Date | null;
  uploadedBy: string;
  views: number;
  downloads: number;
};

/** Metadata accepted from the upload form (no file URL yet). */
export type UploadExamMetadata = Pick<
  Exam,
  "title" | "subject" | "year" | "level"
>;

/** Client-side payload when creating an exam from a PDF file. */
export type ExamInput = UploadExamMetadata & {
  file: File;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (
    isRecord(value) &&
    typeof value.toDate === "function"
  ) {
    const date = value.toDate();
    return date instanceof Date ? date : null;
  }
  return null;
}

/**
 * Validates unknown Firestore document data into an {@link Exam}, or returns null.
 */
export function parseExamDocument(
  docId: string,
  data: unknown
): Exam | null {
  if (!isRecord(data)) return null;

  const {
    title,
    subject,
    year,
    level,
    pdfUrl,
    approved,
    createdAt,
    uploadedBy,
    views,
    downloads,
  } = data;

  if (
    typeof title !== "string" ||
    typeof subject !== "string" ||
    typeof year !== "string" ||
    typeof level !== "string" ||
    typeof pdfUrl !== "string" ||
    typeof approved !== "boolean"
  ) {
    return null;
  }

  return {
    id: docId,
    title,
    subject,
    year,
    level,
    pdfUrl,
    approved,
    createdAt: toDate(createdAt),
    uploadedBy: typeof uploadedBy === "string" ? uploadedBy : "",
    views: typeof views === "number" ? views : 0,
    downloads: typeof downloads === "number" ? downloads : 0,
  };
}
