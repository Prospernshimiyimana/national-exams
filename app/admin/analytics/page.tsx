"use client";

import { useState, useEffect } from "react";
import { BarChart3, FileText, Download, Eye, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminStatsCard from "@/components/admin/AdminStatsCard";
import AdminCharts from "@/components/admin/AdminCharts";
import RecentActivityFeed from "@/components/admin/RecentActivityFeed";
import RequireAuth from "@/components/RequireAuth";
import {
  getDashboardStats,
  getViewsDownloadsOverTime,
  getExamActivityOverTime,
  getRecentActivity,
  getModerationStats,
} from "@/lib/analytics";
import { TrendingExams, MostViewedExams, MostDownloadedExams } from "@/components/TrendingExams";

export default function AnalyticsPage() {
  const [stats, setStats] = useState({
    totalExams: 0,
    approvedExams: 0,
    pendingExams: 0,
    totalViews: 0,
    totalDownloads: 0,
  });
  const [viewsDownloadsData, setViewsDownloadsData] = useState<{ viewsData: { date: string; views: number }[]; downloadsData: { date: string; downloads: number }[] }>({ viewsData: [], downloadsData: [] });
  const [activityData, setActivityData] = useState<{ date: string; count: number }[]>([]);
  const [recentExams, setRecentExams] = useState<any[]>([]);
  const [moderationStats, setModerationStats] = useState({
    pendingApprovals: 0,
    rejectedExams: 0,
    approvalRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [dashboardStats, vdData, actData, recentAct, modStats] = await Promise.all([
          getDashboardStats(),
          getViewsDownloadsOverTime(30),
          getExamActivityOverTime(30),
          getRecentActivity(10),
          getModerationStats(),
        ]);

        setStats(dashboardStats);
        setViewsDownloadsData(vdData);
        setActivityData(actData);
        setRecentExams(recentAct);
        setModerationStats(modStats);
      } catch (error) {
        console.error("Error fetching analytics data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <RequireAuth role="admin">
        <AdminLayout>
          <div className="p-6 sm:p-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          </div>
        </AdminLayout>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth role="admin">
      <AdminLayout>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-8 p-6 sm:p-8"
        >
          {/* Header */}
          <motion.div variants={fadeInUp}>
            <div className="flex items-center gap-2">
              <BarChart3 className="size-6 text-cyan-500" />
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                Analytics Dashboard
              </h1>
            </div>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Track exam performance and user engagement
            </p>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            variants={fadeInUp}
          >
            <AdminStatsCard
              title="Total Exams"
              value={stats.totalExams}
              icon={FileText}
              color="bg-blue-100 text-blue-600"
            />
            <AdminStatsCard
              title="Approved Exams"
              value={stats.approvedExams}
              icon={TrendingUp}
              color="bg-emerald-100 text-emerald-600"
            />
            <AdminStatsCard
              title="Pending Approvals"
              value={stats.pendingExams}
              icon={FileText}
              color="bg-amber-100 text-amber-600"
            />
            <AdminStatsCard
              title="Total Views"
              value={stats.totalViews}
              icon={Eye}
              color="bg-purple-100 text-purple-600"
            />
            <AdminStatsCard
              title="Total Downloads"
              value={stats.totalDownloads}
              icon={Download}
              color="bg-cyan-100 text-cyan-600"
            />
            <AdminStatsCard
              title="Approval Rate"
              value={`${moderationStats.approvalRate}%`}
              icon={TrendingUp}
              color="bg-emerald-100 text-emerald-600"
            />
          </motion.div>

          {/* Charts */}
          <AdminCharts
            viewsData={viewsDownloadsData.viewsData}
            downloadsData={viewsDownloadsData.downloadsData}
            activityData={activityData}
          />

          {/* Recent Activity */}
          <RecentActivityFeed exams={recentExams} />

          {/* Trending Sections */}
          <TrendingExams />
          <MostViewedExams />
          <MostDownloadedExams />
        </motion.div>
      </AdminLayout>
    </RequireAuth>
  );
}
