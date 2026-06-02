import { Timestamp } from "firebase/firestore";

export interface Comment {
  id: string;
  examId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  createdAt: Timestamp;
  likesCount: number;
  isPinned: boolean;
  isHelpful: boolean;
  replyCount: number;
}

export interface Reply {
  id: string;
  commentId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  createdAt: Timestamp;
  likesCount: number;
}

export interface CommentLike {
  id: string;
  commentId: string;
  userId: string;
  createdAt: Timestamp;
}

export function parseCommentDocument(id: string, data: unknown): Comment | null {
  if (!data || typeof data !== "object") return null;

  const doc = data as Record<string, unknown>;

  if (
    typeof doc.examId !== "string" ||
    typeof doc.userId !== "string" ||
    typeof doc.userName !== "string" ||
    typeof doc.text !== "string" ||
    !(doc.createdAt instanceof Timestamp)
  ) {
    return null;
  }

  return {
    id,
    examId: doc.examId,
    userId: doc.userId,
    userName: doc.userName,
    userAvatar: typeof doc.userAvatar === "string" ? doc.userAvatar : undefined,
    text: doc.text,
    createdAt: doc.createdAt,
    likesCount: typeof doc.likesCount === "number" ? doc.likesCount : 0,
    isPinned: typeof doc.isPinned === "boolean" ? doc.isPinned : false,
    isHelpful: typeof doc.isHelpful === "boolean" ? doc.isHelpful : false,
    replyCount: typeof doc.replyCount === "number" ? doc.replyCount : 0,
  };
}

export function parseReplyDocument(id: string, data: unknown): Reply | null {
  if (!data || typeof data !== "object") return null;

  const doc = data as Record<string, unknown>;

  if (
    typeof doc.commentId !== "string" ||
    typeof doc.userId !== "string" ||
    typeof doc.userName !== "string" ||
    typeof doc.text !== "string" ||
    !(doc.createdAt instanceof Timestamp)
  ) {
    return null;
  }

  return {
    id,
    commentId: doc.commentId,
    userId: doc.userId,
    userName: doc.userName,
    userAvatar: typeof doc.userAvatar === "string" ? doc.userAvatar : undefined,
    text: doc.text,
    createdAt: doc.createdAt,
    likesCount: typeof doc.likesCount === "number" ? doc.likesCount : 0,
  };
}

export function parseCommentLikeDocument(id: string, data: unknown): CommentLike | null {
  if (!data || typeof data !== "object") return null;

  const doc = data as Record<string, unknown>;

  if (
    typeof doc.commentId !== "string" ||
    typeof doc.userId !== "string" ||
    !(doc.createdAt instanceof Timestamp)
  ) {
    return null;
  }

  return {
    id,
    commentId: doc.commentId,
    userId: doc.userId,
    createdAt: doc.createdAt,
  };
}
