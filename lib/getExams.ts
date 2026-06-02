import {
  collection,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  where,
  type Query,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import { EXAMS_COLLECTION } from "./exams/constants";
import { parseExamDocument, type Exam } from "@/types/exam";

function sortExams(exams: Exam[]): Exam[] {
  return [...exams].sort((a, b) => {
    const ya = Number.parseInt(a.year, 10);
    const yb = Number.parseInt(b.year, 10);
    if (Number.isFinite(ya) && Number.isFinite(yb) && ya !== yb) {
      return yb - ya;
    }
    return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
  });
}

async function loadExamsFromQuery(q: Query): Promise<Exam[]> {
  const snapshot = await getDocs(q);
  const exams: Exam[] = [];

  for (const docSnap of snapshot.docs) {
    const exam = parseExamDocument(docSnap.id, docSnap.data());
    if (exam) exams.push(exam);
  }

  return sortExams(exams);
}

/**
 * Public catalog: approved exams only (enforced in Firestore query).
 */
export async function getExams(): Promise<Exam[]> {
  const q = query(
    collection(db, EXAMS_COLLECTION),
    where("approved", "==", true),
    orderBy("createdAt", "desc")
  );
  return loadExamsFromQuery(q);
}

/**
 * Admin listing: all exams regardless of approval status.
 */
export async function getAllExams(): Promise<Exam[]> {
  const q = query(collection(db, EXAMS_COLLECTION), orderBy("createdAt", "desc"));
  return loadExamsFromQuery(q);
}

function parseSnapshot(docs: { id: string; data: () => unknown }[]): Exam[] {
  const exams: Exam[] = [];
  for (const docSnap of docs) {
    const exam = parseExamDocument(docSnap.id, docSnap.data());
    if (exam) exams.push(exam);
  }
  return sortExams(exams);
}

export function watchApprovedExams(
  onNext: (exams: Exam[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, EXAMS_COLLECTION),
    where("approved", "==", true),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => onNext(parseSnapshot(snapshot.docs)),
    (error) => onError?.(error)
  );
}

export function watchAllExams(
  onNext: (exams: Exam[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(db, EXAMS_COLLECTION), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => onNext(parseSnapshot(snapshot.docs)),
    (error) => onError?.(error)
  );
}

export function watchPendingExams(
  onNext: (exams: Exam[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, EXAMS_COLLECTION),
    where("approved", "==", false),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snapshot) => onNext(parseSnapshot(snapshot.docs)),
    (error) => onError?.(error)
  );
}
