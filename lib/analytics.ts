/**
 * Firestore analytics query functions for admin dashboard
 */

import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  count,
  sum,
  getAggregateFromServer,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { EXAMS_COLLECTION } from "@/lib/exams/constants";
import type { Exam } from "@/types/exam";
import { parseExamDocument } from "@/types/exam";

/**
 * Get overall statistics for the dashboard
 */
export async function getDashboardStats() {
  try {
    // Get total exams count
    const totalExamsSnapshot = await getAggregateFromServer(
      collection(db, EXAMS_COLLECTION),
      {
        total: count(),
      }
    );

    // Get approved exams count
    const approvedExamsSnapshot = await getAggregateFromServer(
      query(collection(db, EXAMS_COLLECTION), where("approved", "==", true)),
      {
        total: count(),
      }
    );

    // Get pending exams count
    const pendingExamsSnapshot = await getAggregateFromServer(
      query(collection(db, EXAMS_COLLECTION), where("approved", "==", false)),
      {
        total: count(),
      }
    );

    // Get total views
    const totalViewsSnapshot = await getAggregateFromServer(
      collection(db, EXAMS_COLLECTION),
      {
        total: sum("views"),
      }
    );

    // Get total downloads
    const totalDownloadsSnapshot = await getAggregateFromServer(
      collection(db, EXAMS_COLLECTION),
      {
        total: sum("downloads"),
      }
    );

    return {
      totalExams: totalExamsSnapshot.data().total || 0,
      approvedExams: approvedExamsSnapshot.data().total || 0,
      pendingExams: pendingExamsSnapshot.data().total || 0,
      totalViews: totalViewsSnapshot.data().total || 0,
      totalDownloads: totalDownloadsSnapshot.data().total || 0,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalExams: 0,
      approvedExams: 0,
      pendingExams: 0,
      totalViews: 0,
      totalDownloads: 0,
    };
  }
}

/**
 * Get exam activity over time (last 30 days)
 */
export async function getExamActivityOverTime(days: number = 30) {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const q = query(
      collection(db, EXAMS_COLLECTION),
      where("createdAt", ">=", cutoffDate),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    const exams: Exam[] = [];

    snapshot.forEach((doc) => {
      const exam = parseExamDocument(doc.id, doc.data());
      if (exam) {
        exams.push(exam);
      }
    });

    // Group by date
    const activityByDate: Record<string, number> = {};
    exams.forEach((exam) => {
      if (exam.createdAt) {
        const dateKey = exam.createdAt.toISOString().split("T")[0];
        activityByDate[dateKey] = (activityByDate[dateKey] || 0) + 1;
      }
    });

    // Convert to array for charts
    return Object.entries(activityByDate)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (error) {
    console.error("Error fetching exam activity over time:", error);
    return [];
  }
}

/**
 * Get views/downloads over time (last 30 days)
 */
export async function getViewsDownloadsOverTime(days: number = 30) {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const q = query(
      collection(db, EXAMS_COLLECTION),
      where("createdAt", ">=", cutoffDate),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    const exams: Exam[] = [];

    snapshot.forEach((doc) => {
      const exam = parseExamDocument(doc.id, doc.data());
      if (exam) {
        exams.push(exam);
      }
    });

    // Group by date
    const viewsByDate: Record<string, number> = {};
    const downloadsByDate: Record<string, number> = {};

    exams.forEach((exam) => {
      if (exam.createdAt) {
        const dateKey = exam.createdAt.toISOString().split("T")[0];
        viewsByDate[dateKey] = (viewsByDate[dateKey] || 0) + (exam.views || 0);
        downloadsByDate[dateKey] = (downloadsByDate[dateKey] || 0) + (exam.downloads || 0);
      }
    });

    // Convert to arrays for charts
    const viewsData = Object.entries(viewsByDate)
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const downloadsData = Object.entries(downloadsByDate)
      .map(([date, downloads]) => ({ date, downloads }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return { viewsData, downloadsData };
  } catch (error) {
    console.error("Error fetching views/downloads over time:", error);
    return { viewsData: [], downloadsData: [] };
  }
}

/**
 * Get recent activity (last 10 exams)
 */
export async function getRecentActivity(limitCount: number = 10) {
  try {
    const q = query(
      collection(db, EXAMS_COLLECTION),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);
    const exams: Exam[] = [];

    snapshot.forEach((doc) => {
      const exam = parseExamDocument(doc.id, doc.data());
      if (exam) {
        exams.push(exam);
      }
    });

    return exams;
  } catch (error) {
    console.error("Error fetching recent activity:", error);
    return [];
  }
}

/**
 * Get moderation stats
 */
export async function getModerationStats() {
  try {
    const stats = await getDashboardStats();
    const approvalRate =
      stats.totalExams > 0
        ? ((stats.approvedExams / stats.totalExams) * 100).toFixed(1)
        : "0";

    return {
      pendingApprovals: stats.pendingExams,
      rejectedExams: 0, // Would need a separate field for rejected
      approvalRate: Number(approvalRate),
    };
  } catch (error) {
    console.error("Error fetching moderation stats:", error);
    return {
      pendingApprovals: 0,
      rejectedExams: 0,
      approvalRate: 0,
    };
  }
}
