import { deleteDoc, doc } from "firebase/firestore";
import { db } from "./firebase";
import { EXAMS_COLLECTION } from "./exams/constants";

export type DeleteExamResult =
  | { success: true }
  | { success: false; error: string };

/**
 * Permanently removes an exam document from Firestore.
 * Does not remove the PDF from Storage; add Storage cleanup if required.
 */
export async function deleteExam(examId: string): Promise<DeleteExamResult> {
  if (!examId.trim()) {
    return { success: false, error: "Missing exam id" };
  }

  try {
    await deleteDoc(doc(db, EXAMS_COLLECTION, examId));
    return { success: true };
  } catch (error) {
    console.error("deleteExam failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Delete failed",
    };
  }
}
