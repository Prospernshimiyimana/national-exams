"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  ThumbsUp,
  Reply,
  Trash2,
  Pin,
  CheckCircle,
  User,
  Loader2,
  Send,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import {
  addComment,
  subscribeToComments,
  likeComment,
  didUserLikeComment,
  deleteComment,
  pinComment,
  markCommentHelpful,
} from "@/lib/comments";
import type { Comment } from "@/types/comment";
import ReplyComponent from "@/components/Reply";

interface CommentsProps {
  examId: string;
}

export default function Comments({ examId }: CommentsProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [showReplies, setShowReplies] = useState<Set<string>>(new Set());
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToComments(examId, (data) => {
      setComments(data);
      setHasMore(data.length >= 20);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [examId]);

  useEffect(() => {
    if (!user) return;

    // Check which comments the user has liked
    comments.forEach(async (comment) => {
      const hasLiked = await didUserLikeComment(comment.id, user.uid);
      if (hasLiked) {
        setLikedComments((prev) => new Set([...prev, comment.id]));
      }
    });
  }, [comments, user]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setSubmitting(true);
    try {
      await addComment(
        examId,
        user.uid,
        user.email?.split("@")[0] || "Anonymous",
        undefined,
        newComment.trim()
      );
      setNewComment("");
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (commentId: string) => {
    if (!user) return;

    const liked = await likeComment(commentId, user.uid);
    if (liked) {
      setLikedComments((prev) => new Set([...prev, commentId]));
    } else {
      setLikedComments((prev) => {
        const newSet = new Set(prev);
        newSet.delete(commentId);
        return newSet;
      });
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    const success = await deleteComment(commentId);
    if (success) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    }
  };

  const handlePin = async (commentId: string, isPinned: boolean) => {
    const success = await pinComment(commentId, !isPinned);
    if (success) {
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, isPinned: !isPinned } : c))
      );
    }
  };

  const handleMarkHelpful = async (commentId: string, isHelpful: boolean) => {
    const success = await markCommentHelpful(commentId, !isHelpful);
    if (success) {
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, isHelpful: !isHelpful } : c))
      );
    }
  };

  const toggleReplies = (commentId: string) => {
    setShowReplies((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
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
      <div className="mt-12">
        <h2 className="text-lg font-semibold text-slate-950">Discussion</h2>
        <div className="mt-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <h2 className="text-lg font-semibold text-slate-950">
        Discussion ({comments.length})
      </h2>

      {/* Add Comment Form */}
      {user ? (
        <motion.form
          onSubmit={handleSubmitComment}
          className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <div className="flex gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
              <User className="size-5 text-slate-500" />
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts about this exam..."
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                rows={3}
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={!newComment.trim() || submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {submitting ? "Posting..." : "Post Comment"}
                </button>
              </div>
            </div>
          </div>
        </motion.form>
      ) : (
        <motion.div
          className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <MessageSquare className="mx-auto size-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-900">
            Sign in to join the discussion
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Share your thoughts and ask questions about this exam
          </p>
        </motion.div>
      )}

      {/* Comments List */}
      {comments.length === 0 ? (
        <motion.div
          className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
        >
          <MessageSquare className="mx-auto size-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-900">No comments yet</p>
          <p className="mt-1 text-xs text-slate-600">
            Be the first to share your thoughts about this exam
          </p>
        </motion.div>
      ) : (
        <motion.div
          className="mt-6 space-y-4"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {comments.map((comment, index) => (
            <motion.div
              key={comment.id}
              variants={fadeInUp}
              custom={index}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              {/* Comment Header */}
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <User className="size-5 text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">
                      {comment.userName}
                    </span>
                    {comment.isPinned && (
                      <Pin className="size-3 text-amber-500" />
                    )}
                    {comment.isHelpful && (
                      <CheckCircle className="size-3 text-emerald-500" />
                    )}
                    <span className="text-xs text-slate-500">
                      {formatTime(comment.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{comment.text}</p>
                </div>
              </div>

              {/* Comment Actions */}
              <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3">
                <button
                  onClick={() => handleLike(comment.id)}
                  className={`flex items-center gap-1.5 text-xs font-medium transition ${
                    likedComments.has(comment.id)
                      ? "text-emerald-600"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <ThumbsUp
                    className={`size-3.5 ${likedComments.has(comment.id) ? "fill-current" : ""}`}
                  />
                  {comment.likesCount}
                </button>
                <button
                  onClick={() => toggleReplies(comment.id)}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-700"
                >
                  <Reply className="size-3.5" />
                  {comment.replyCount > 0 ? `${comment.replyCount} replies` : "Reply"}
                </button>
                {user && (user.uid === comment.userId || user.email === "admin@rwandaexams.com") && (
                  <>
                    {user.email === "admin@rwandaexams.com" && (
                      <>
                        <button
                          onClick={() => handlePin(comment.id, comment.isPinned)}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-700"
                        >
                          <Pin className="size-3.5" />
                          {comment.isPinned ? "Unpin" : "Pin"}
                        </button>
                        <button
                          onClick={() => handleMarkHelpful(comment.id, comment.isHelpful)}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-700"
                        >
                          <CheckCircle className="size-3.5" />
                          {comment.isHelpful ? "Unmark helpful" : "Mark helpful"}
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-red-600 transition hover:text-red-700"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  </>
                )}
              </div>

              {/* Replies */}
              {showReplies.has(comment.id) && (
                <div className="mt-4 ml-12">
                  <ReplyComponent commentId={comment.id} />
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Load More Button */}
      {hasMore && comments.length > 0 && (
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              // Load more comments logic would go here
              // For now, we'll just hide the button since we're using real-time listeners
              setHasMore(false);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            Load More Comments
          </button>
        </div>
      )}
    </div>
  );
}
