import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import { EXAMS_COLLECTION } from "./exams/constants";
import { parseExamDocument, type Exam } from "@/types/exam";

/**
 * Loads one exam by Firestore document id.
 */
export async function getExamById(id: string | undefined): Promise<Exam | null> {
  if (!id) return null;
  const trimmed = id.trim();
  if (!trimmed) return null;

  const snap = await getDoc(doc(db, EXAMS_COLLECTION, trimmed));
  if (!snap.exists) return null;

  const exam = parseExamDocument(snap.id, snap.data());
  return exam?.approved ? exam : null;
}

/**
 * Up to `max` other exams with the same subject, then same year, excluding `exam`.
 */
export async function getRelatedExams(
  exam: Exam,
  max = 3
): Promise<Exam[]> {
  const seen = new Set<string>([exam.id]);
  const out: Exam[] = [];

  const pushParsed = (docId: string, data: unknown) => {
    if (seen.has(docId) || out.length >= max) return;
    const e = parseExamDocument(docId, data);
    if (!e) return;
    seen.add(docId);
    out.push(e);
  };

  const subjectSnap = await getDocs(
    query(
      collection(db, EXAMS_COLLECTION),
      where("subject", "==", exam.subject),
      where("approved", "==", true),
      limit(20)
    )
  );
  for (const d of subjectSnap.docs) {
    pushParsed(d.id, d.data());
  }

  if (out.length < max) {
    const yearSnap = await getDocs(
      query(
        collection(db, EXAMS_COLLECTION),
        where("year", "==", exam.year),
        where("approved", "==", true),
        limit(20)
      )
    );
    for (const d of yearSnap.docs) {
      pushParsed(d.id, d.data());
    }
  }

  return out.slice(0, max);
}

export async function incrementExamViews(id: string): Promise<void> {
  if (!id.trim()) return;
  await updateDoc(doc(db, EXAMS_COLLECTION, id.trim()), {
    views: increment(1),
  });
}

export async function incrementExamDownloads(id: string): Promise<void> {
  if (!id.trim()) return;
  await updateDoc(doc(db, EXAMS_COLLECTION, id.trim()), {
    downloads: increment(1),
  });
}
