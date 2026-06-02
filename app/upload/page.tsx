"use client";

import { useState, useRef, useEffect } from "react";
import { FileUp, Loader2, Upload, X, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fadeInUp, buttonTap } from "@/lib/animations";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { MAX_PDF_BYTES, uploadExam } from "@/lib/uploadExam";

export default function UploadPage() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subject: "",
    year: "",
    level: "",
  });
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      handleFileSelect(droppedFile);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    setError(null);
    
    if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      return;
    }
    if (selectedFile.size > MAX_PDF_BYTES) {
      setError("PDF must be 10MB or smaller.");
      return;
    }
    
    setFile(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMounted.current) setError(null);

    console.log("[Upload] Starting upload process");

    if (!file) {
      console.error("[Upload] No file selected");
      if (isMounted.current) setError("Please select a PDF file.");
      return;
    }
    if (!form.title.trim() || !form.subject.trim() || !form.year.trim() || !form.level.trim()) {
      console.error("[Upload] Missing form fields:", form);
      if (isMounted.current) setError("Please fill in all fields.");
      return;
    }
    if (!user) {
      console.error("[Upload] User not authenticated");
      if (isMounted.current) setError("Please log in before uploading.");
      return;
    }

    console.log("[Upload] Validation passed, starting upload");
    if (isMounted.current) {
      setSubmitting(true);
      setProgress(0);
    }

    try {
      const isAdmin = user.role === "admin";
      console.log("[Upload] User role:", user.role, "isAdmin:", isAdmin);
      console.log("[Upload] Calling uploadExam with file:", file.name, "size:", file.size);
      
      const result = await uploadExam(file, form, user.uid, setProgress, isAdmin);

      console.log("[Upload] uploadExam returned:", result);

      if (!isMounted.current) return;

      setSubmitting(false);
      
      if (!result.success) {
        console.error("[Upload] Upload failed:", result.error);
        setError(result.error);
        return;
      }
      
      console.log("[Upload] Upload successful");
      if (isAdmin) {
        success("Exam uploaded and approved successfully!");
      } else {
        success("Exam submitted for admin review.");
      }
      setForm({ title: "", subject: "", year: "", level: "" });
      setFile(null);
      setProgress(0);
    } catch (err) {
      console.error("[Upload] Unexpected error:", err);
      if (isMounted.current) {
        setSubmitting(false);
        setError(err instanceof Error ? err.message : "An unexpected error occurred during upload.");
      }
    } finally {
      if (isMounted.current) {
        console.log("[Upload] Resetting submitting state");
        setSubmitting(false);
      }
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500";

  return (
    <RequireAuth redirectTo="upload">
      <motion.div
        className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
      >
        <motion.header className="mb-8" variants={fadeInUp}>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Upload Exam
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Add metadata and a PDF. Submissions are stored in Firebase and wait
            for admin approval.
          </p>
          {user && (
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              Welcome, {user.email}. {user.role === "admin" ? "Your uploads will be automatically approved." : "Your uploads will be reviewed by an admin."}
            </p>
          )}
        </motion.header>

        <motion.form
          onSubmit={handleSubmit}
          className="space-y-6"
          variants={fadeInUp}
        >
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            {/* File Upload */}
            <div>
              <label htmlFor="pdf" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                PDF file
              </label>
              <div
                className={`relative rounded-xl border-2 border-dashed transition-all ${
                  dragActive
                    ? "border-cyan-500 bg-cyan-50 dark:bg-cyan-950/20"
                    : "border-slate-300 bg-slate-50 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900/50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  id="pdf"
                  type="file"
                  accept="application/pdf"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0];
                    if (selectedFile) handleFileSelect(selectedFile);
                  }}
                  disabled={submitting}
                />
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  {file ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3"
                    >
                      <div className="flex size-12 items-center justify-center rounded-full bg-cyan-100 dark:bg-cyan-900/30">
                        <FileUp className="size-6 text-cyan-600 dark:text-cyan-400" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{file.name}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {(file.size / 1024 / 1024).toFixed(2)}MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 transition-colors"
                      >
                        <X className="size-4" />
                      </button>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800">
                        <Upload className="size-6 text-slate-600 dark:text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          Drag and drop your PDF here
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          or click to browse
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                PDF only. Maximum file size: 10MB.
              </p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Title
                </label>
                <input
                  id="title"
                  type="text"
                  placeholder="e.g. Mathematics Paper 3"
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  disabled={submitting}
                />
              </div>

              <div>
                <label htmlFor="subject" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  placeholder="e.g. Mathematics"
                  className={inputClass}
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  disabled={submitting}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="year" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Year
                  </label>
                  <input
                    id="year"
                    type="text"
                    placeholder="e.g. 2024"
                    className={inputClass}
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    disabled={submitting}
                  />
                </div>
                <div>
                  <label htmlFor="level" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Level
                  </label>
                  <input
                    id="level"
                    type="text"
                    placeholder="e.g. S6"
                    className={inputClass}
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    disabled={submitting}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Error Alert */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-sm dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400"
                role="alert"
              >
                <p className="font-medium">Upload failed</p>
                <p className="mt-1 text-red-800/90 dark:text-red-400/90">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Progress Bar */}
          <AnimatePresence>
            {submitting && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Uploading PDF...</span>
                  <span className="font-medium text-slate-900 dark:text-white">{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={submitting || !file}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:shadow-cyan-500/40 disabled:cursor-not-allowed disabled:opacity-50"
            {...buttonTap}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="size-4" aria-hidden />
                Submit exam
              </>
            )}
          </motion.button>
        </motion.form>
      </motion.div>
    </RequireAuth>
  );
}
