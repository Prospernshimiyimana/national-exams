import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { EXAMS_COLLECTION } from "@/lib/exams/constants";
import type { UploadExamMetadata } from "@/types/exam";

export type CreateExamInput = UploadExamMetadata & {
  pdfUrl: string;
  uploadedBy: string;
  approved?: boolean;
};

export async function createExam(input: CreateExamInput): Promise<string> {
  const docRef = await addDoc(collection(db, EXAMS_COLLECTION), {
    title: input.title.trim(),
    subject: input.subject.trim(),
    year: input.year.trim(),
    level: input.level.trim(),
    pdfUrl: input.pdfUrl.trim(),
    approved: input.approved ?? false,
    uploadedBy: input.uploadedBy,
    createdAt: serverTimestamp(),
    views: 0,
    downloads: 0,
  });

  return docRef.id;
}
