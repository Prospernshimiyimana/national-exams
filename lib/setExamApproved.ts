import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { EXAMS_COLLECTION } from "./exams/constants";

export type SetExamApprovedResult =
  | { success: true }
  | { success: false; error: string };

/**
 * Updates the `approved` flag on an exam document.
 * Requires Firestore rules that allow this write (e.g. admin-only in production).
 */
export async function setExamApproved(
  examId: string,
  approved: boolean
): Promise<SetExamApprovedResult> {
  if (!examId.trim()) {
    return { success: false, error: "Missing exam id" };
  }

  try {
    await updateDoc(doc(db, EXAMS_COLLECTION, examId), { approved });
    return { success: true };
  } catch (error) {
    console.error("setExamApproved failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Update failed",
    };
  }
}

export const approveExam = (examId: string) => setExamApproved(examId, true);
