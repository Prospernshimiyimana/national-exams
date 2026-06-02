import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import type { Exam } from "@/types/exam";

const SAVED_EXAMS_COLLECTION = "savedExams";

export interface SavedExam {
  id: string;
  userId: string;
  examId: string;
  exam: Exam;
  createdAt: Timestamp;
}

export async function saveExamToFavorites(
  userId: string,
  exam: Exam
): Promise<{ success: boolean; error?: string }> {
  try {
    const savedExamRef = collection(db, SAVED_EXAMS_COLLECTION);
    await addDoc(savedExamRef, {
      userId,
      examId: exam.id,
      exam,
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error("Error saving exam to favorites:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save exam",
    };
  }
}

export async function removeExamFromFavorites(
  userId: string,
  examId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const q = query(
      collection(db, SAVED_EXAMS_COLLECTION),
      where("userId", "==", userId),
      where("examId", "==", examId)
    );
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return { success: false, error: "Saved exam not found" };
    }
    
    const docToDelete = querySnapshot.docs[0];
    await deleteDoc(doc(db, SAVED_EXAMS_COLLECTION, docToDelete.id));
    return { success: true };
  } catch (error) {
    console.error("Error removing exam from favorites:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to remove exam",
    };
  }
}

export async function getUserFavorites(
  userId: string
): Promise<{ exams: Exam[]; error?: string }> {
  try {
    const q = query(
      collection(db, SAVED_EXAMS_COLLECTION),
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    
    const exams = querySnapshot.docs.map((doc) => {
      const data = doc.data() as SavedExam;
      return data.exam;
    });
    
    return { exams };
  } catch (error) {
    console.error("Error fetching user favorites:", error);
    return {
      exams: [],
      error: error instanceof Error ? error.message : "Failed to fetch favorites",
    };
  }
}

export async function isExamSaved(
  userId: string,
  examId: string
): Promise<boolean> {
  try {
    const q = query(
      collection(db, SAVED_EXAMS_COLLECTION),
      where("userId", "==", userId),
      where("examId", "==", examId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking if exam is saved:", error);
    return false;
  }
}
