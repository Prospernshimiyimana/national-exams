"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Settings,
  Upload,
} from "lucide-react";
import { motion } from "framer-motion";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import RequireAuth from "@/components/RequireAuth";
import Button from "@/components/Button";
import { fadeInUp, staggerContainer } from "@/lib/animations";

const sectionIcons = {
  exams: FileText,
  pending: Clock,
  uploads: Upload,
  settings: Settings,
};

type AdminSectionPageProps = {
  title: string;
  eyebrow: string;
  description: string;
  iconName: keyof typeof sectionIcons;
  actions: string[];
  primaryHref?: string;
  primaryLabel?: string;
};

export default function AdminSectionPage({
  title,
  eyebrow,
  description,
  iconName,
  actions,
  primaryHref = "/admin",
  primaryLabel = "Back to dashboard",
}: AdminSectionPageProps) {
  const Icon = sectionIcons[iconName];

  return (
    <RequireAuth role="admin">
      <AdminLayout>
        <motion.div
          className="space-y-8"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <AdminPageHeader
            eyebrow={eyebrow}
            title={title}
            description={description}
            icon={Icon}
            action={
              <Button href={primaryHref}>
                {primaryLabel}
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            }
          />

          <motion.div className="grid gap-4 md:grid-cols-3" variants={staggerContainer}>
            {actions.map((action) => (
              <motion.div
                key={action}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-950/10"
                variants={fadeInUp}
              >
                <CheckCircle2 className="size-5 text-emerald-600" aria-hidden />
                <p className="mt-4 text-sm font-medium leading-6 text-slate-700">
                  {action}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </AdminLayout>
    </RequireAuth>
  );
}
