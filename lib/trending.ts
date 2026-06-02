/**
 * Firestore query functions for trending and popular exams
 */

import { collection, query, limit, getDocs, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Exam } from "@/types/exam";
import { parseExamDocument } from "@/types/exam";

const EXAMS_COLLECTION = "exams";

/**
 * Calculate trending score based on views, downloads, and recency
 * Formula: (views * 1) + (downloads * 3) + recency boost
 */
function calculateTrendingScore(exam: Exam): number {
  const views = exam.views || 0;
  const downloads = exam.downloads || 0;

  // Base score
  let score = (views * 1) + (downloads * 3);

  // Recency boost: exams created in the last 30 days get a boost
  if (exam.createdAt) {
    const createdAtDate = exam.createdAt;
    const daysSinceCreation = (Date.now() - createdAtDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceCreation < 30) {
      score += (30 - daysSinceCreation) * 10; // Boost decreases as exam gets older
    }
  }

  return score;
}

/**
 * Fetch trending exams based on engagement score
 */
export async function getTrendingExams(limitCount: number = 8): Promise<Exam[]> {
  try {
    const q = query(
      collection(db, EXAMS_COLLECTION),
      where("approved", "==", true),
      limit(50) // Fetch more to calculate scores, then sort
    );
    
    const snapshot = await getDocs(q);
    const exams: Exam[] = [];
    
    snapshot.forEach((doc) => {
      const exam = parseExamDocument(doc.id, doc.data());
      if (exam) {
        exams.push(exam);
      }
    });
    
    // Sort by trending score
    exams.sort((a, b) => calculateTrendingScore(b) - calculateTrendingScore(a));
    
    // Return top N
    return exams.slice(0, limitCount);
  } catch (error) {
    console.error("Error fetching trending exams:", error);
    return [];
  }
}

/**
 * Fetch most viewed exams
 */
export async function getMostViewedExams(limitCount: number = 8): Promise<Exam[]> {
  try {
    const q = query(
      collection(db, EXAMS_COLLECTION),
      where("approved", "==", true),
      limit(50) // Fetch more to sort in memory
    );

    const snapshot = await getDocs(q);
    const exams: Exam[] = [];

    snapshot.forEach((doc) => {
      const exam = parseExamDocument(doc.id, doc.data());
      if (exam) {
        exams.push(exam);
      }
    });

    // Sort by views in memory
    exams.sort((a, b) => (b.views || 0) - (a.views || 0));

    // Return top N
    return exams.slice(0, limitCount);
  } catch (error) {
    console.error("Error fetching most viewed exams:", error);
    return [];
  }
}

/**
 * Fetch most downloaded exams
 */
export async function getMostDownloadedExams(limitCount: number = 8): Promise<Exam[]> {
  try {
    const q = query(
      collection(db, EXAMS_COLLECTION),
      where("approved", "==", true),
      limit(50) // Fetch more to sort in memory
    );

    const snapshot = await getDocs(q);
    const exams: Exam[] = [];

    snapshot.forEach((doc) => {
      const exam = parseExamDocument(doc.id, doc.data());
      if (exam) {
        exams.push(exam);
      }
    });

    // Sort by downloads in memory
    exams.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));

    // Return top N
    return exams.slice(0, limitCount);
  } catch (error) {
    console.error("Error fetching most downloaded exams:", error);
    return [];
  }
}

/**
 * Check if an exam is trending (high engagement score)
 */
export function isTrendingExam(exam: Exam): boolean {
  const score = calculateTrendingScore(exam);
  // Consider trending if score is above 50 (adjust threshold as needed)
  return score > 50;
}
