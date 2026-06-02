"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ThumbsUp, User, Loader2, Send, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { addReply, subscribeToReplies, likeComment, didUserLikeComment } from "@/lib/comments";
import type { Reply } from "@/types/comment";

interface ReplyComponentProps {
  commentId: string;
}

export default function ReplyComponent({ commentId }: ReplyComponentProps) {
  const { user } = useAuth();
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReply, setNewReply] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [likedReplies, setLikedReplies] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unsubscribe = subscribeToReplies(commentId, (data) => {
      setReplies(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [commentId]);

  useEffect(() => {
    if (!user) return;

    replies.forEach(async (reply) => {
      const hasLiked = await didUserLikeComment(reply.id, user.uid);
      if (hasLiked) {
        setLikedReplies((prev) => new Set([...prev, reply.id]));
      }
    });
  }, [replies, user]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newReply.trim()) return;

    setSubmitting(true);
    try {
      await addReply(
        commentId,
        user.uid,
        user.email?.split("@")[0] || "Anonymous",
        undefined,
        newReply.trim()
      );
      setNewReply("");
    } catch (error) {
      console.error("Error submitting reply:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (replyId: string) => {
    if (!user) return;

    const liked = await likeComment(replyId, user.uid);
    if (liked) {
      setLikedReplies((prev) => new Set([...prev, replyId]));
    } else {
      setLikedReplies((prev) => {
        const newSet = new Set(prev);
        newSet.delete(replyId);
        return newSet;
      });
    }
  };

  const formatTime = (timestamp: { toDate: () => Date } | null) => {
    if (!timestamp) return "";
    const date = timestamp.toDate();
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-200" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Add Reply Form */}
      {user && (
        <motion.form
          onSubmit={handleSubmitReply}
          className="rounded-lg border border-slate-200 bg-slate-50 p-3"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <div className="flex gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-200">
              <User className="size-4 text-slate-500" />
            </div>
            <div className="flex-1">
              <input
                type="text"
                value={newReply}
                onChange={(e) => setNewReply(e.target.value)}
                placeholder="Write a reply..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={!newReply.trim() || submitting}
              className="inline-flex items-center justify-center rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
            </button>
          </div>
        </motion.form>
      )}

      {/* Replies List */}
      {replies.length === 0 ? (
        <p className="text-xs text-slate-500">No replies yet. Be the first to reply!</p>
      ) : (
        <motion.div
          className="space-y-3"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {replies.map((reply, index) => (
            <motion.div
              key={reply.id}
              variants={fadeInUp}
              custom={index}
              className="flex gap-3 rounded-lg bg-slate-50 p-3"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-200">
                <User className="size-4 text-slate-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">
                    {reply.userName}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatTime(reply.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{reply.text}</p>
                <div className="mt-2 flex items-center gap-3">
                  <button
                    onClick={() => handleLike(reply.id)}
                    className={`flex items-center gap-1 text-xs font-medium transition ${
                      likedReplies.has(reply.id)
                        ? "text-emerald-600"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    <ThumbsUp
                      className={`size-3 ${likedReplies.has(reply.id) ? "fill-current" : ""}`}
                    />
                    {reply.likesCount}
                  </button>
                  {user && user.uid === reply.userId && (
                    <button className="flex items-center gap-1 text-xs font-medium text-red-600 transition hover:text-red-700">
                      <Trash2 className="size-3" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
