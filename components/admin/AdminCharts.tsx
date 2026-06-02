"use client";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations";

interface ChartData {
  date: string;
  value?: number;
  views?: number;
  downloads?: number;
  count?: number;
}

interface AdminChartsProps {
  viewsData: ChartData[];
  downloadsData: ChartData[];
  activityData: ChartData[];
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function AdminCharts({
  viewsData,
  downloadsData,
  activityData,
}: AdminChartsProps) {
  return (
    <div className="space-y-6">
      {/* Views & Downloads Chart */}
      <motion.div
        className="surface-card overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5"
        variants={fadeInUp}
      >
        <h3 className="mb-6 text-lg font-semibold text-slate-950">
          Views & Downloads Over Time
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={viewsData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
            <XAxis
              dataKey="date"
              className="text-xs text-slate-600"
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
              }}
            />
            <YAxis className="text-xs text-slate-600" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
              labelFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                });
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="views"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Views"
            />
            <Line
              type="monotone"
              dataKey="downloads"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              name="Downloads"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Activity Chart */}
      <motion.div
        className="surface-card overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5"
        variants={fadeInUp}
      >
        <h3 className="mb-6 text-lg font-semibold text-slate-950">
          Exam Uploads Over Time
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={activityData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200" />
            <XAxis
              dataKey="date"
              className="text-xs text-slate-600"
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
              }}
            />
            <YAxis className="text-xs text-slate-600" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
              labelFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                });
              }}
            />
            <Legend />
            <Bar dataKey="count" fill="#f59e0b" name="Uploads" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
