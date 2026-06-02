"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import ShareModal from "@/components/ShareModal";
import { generateExamShareUrl } from "@/lib/share";

interface ShareButtonProps {
  examId: string;
  examTitle: string;
  variant?: "icon" | "full";
  size?: "sm" | "md" | "lg";
}

export default function ShareButton({
  examId,
  examTitle,
  variant = "icon",
  size = "md",
}: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const shareUrl = generateExamShareUrl(examId);

  const sizeClasses = {
    sm: "size-8",
    md: "size-10",
    lg: "size-12",
  };

  const iconSizeClasses = {
    sm: "size-4",
    md: "size-5",
    lg: "size-6",
  };

  if (variant === "icon") {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className={`flex items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-all duration-200 hover:bg-gray-200 hover:text-gray-900 active:scale-95 ${sizeClasses[size]}`}
          aria-label="Share exam"
        >
          <Share2 className={iconSizeClasses[size]} />
        </button>
        <ShareModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          url={shareUrl}
          title={examTitle}
        />
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 active:scale-95"
      >
        <Share2 className="size-4" />
        Share
      </button>
      <ShareModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        url={shareUrl}
        title={examTitle}
      />
    </>
  );
}
