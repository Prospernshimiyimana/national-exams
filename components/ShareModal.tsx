"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, MessageCircle, Mail, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ToastProvider";
import {
  copyToClipboard,
  generateWhatsAppShareUrl,
  generateEmailShareUrl,
} from "@/lib/share";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  title: string;
}

const shareOptions = [
  {
    name: "Copy Link",
    icon: Copy,
    color: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    action: "copy",
  },
  {
    name: "WhatsApp",
    icon: MessageCircle,
    color: "bg-green-100 text-green-700 hover:bg-green-200",
    action: "whatsapp",
  },
  {
    name: "Email",
    icon: Mail,
    color: "bg-purple-100 text-purple-700 hover:bg-purple-200",
    action: "email",
  },
];

export default function ShareModal({ isOpen, onClose, url, title }: ShareModalProps) {
  const { success, error: toastError } = useToast();
  const [copied, setCopied] = useState(false);

  const handleShare = async (action: string) => {
    switch (action) {
      case "copy":
        const copySuccess = await copyToClipboard(url);
        if (copySuccess) {
          setCopied(true);
          success("Link copied to clipboard!");
          setTimeout(() => setCopied(false), 2000);
        } else {
          toastError("Failed to copy link");
        }
        break;
      case "whatsapp":
        window.open(generateWhatsAppShareUrl(url, title), "_blank");
        break;
      case "email":
        window.open(generateEmailShareUrl(url, title), "_blank");
        break;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                <h3 className="text-lg font-semibold text-gray-900">Share Exam</h3>
                <button
                  onClick={onClose}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Content */}
              <div className="px-6 py-6">
                {/* URL Display */}
                <div className="mb-6 rounded-xl bg-gray-50 p-4">
                  <p className="mb-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Exam Link
                  </p>
                  <p className="truncate text-sm text-gray-900">{url}</p>
                </div>

                {/* Share Options */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {shareOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.name}
                        onClick={() => handleShare(option.action)}
                        className={`flex flex-col items-center gap-2 rounded-xl p-4 transition-all duration-200 hover:scale-105 active:scale-95 ${option.color}`}
                      >
                        {option.action === "copy" && copied ? (
                          <Check className="size-6" />
                        ) : (
                          <Icon className="size-6" />
                        )}
                        <span className="text-xs font-medium">{option.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                <p className="text-center text-xs text-gray-500">
                  Share this exam with your classmates
                </p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
