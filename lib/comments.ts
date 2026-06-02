/**
 * Firestore logic functions for comments system
 */

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  increment,
  onSnapshot,
  QuerySnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Comment, Reply, CommentLike } from "@/types/comment";
import {
  parseCommentDocument,
  parseReplyDocument,
  parseCommentLikeDocument,
} from "@/types/comment";

export const COMMENTS_COLLECTION = "comments";
export const REPLIES_COLLECTION = "replies";
export const COMMENT_LIKES_COLLECTION = "commentLikes";

/**
 * Add a new comment to an exam
 */
export async function addComment(
  examId: string,
  userId: string,
  userName: string,
  userAvatar: string | undefined,
  text: string
): Promise<Comment | null> {
  try {
    const docRef = await addDoc(collection(db, COMMENTS_COLLECTION), {
      examId,
      userId,
      userName,
      userAvatar,
      text,
      createdAt: new Date(),
      likesCount: 0,
      isPinned: false,
      isHelpful: false,
      replyCount: 0,
    });

    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    return parseCommentDocument(docRef.id, docSnap.data());
  } catch (error) {
    console.error("Error adding comment:", error);
    return null;
  }
}

/**
 * Get comments for an exam
 */
export async function getComments(
  examId: string,
  limitCount: number = 20
): Promise<Comment[]> {
  try {
    const q = query(
      collection(db, COMMENTS_COLLECTION),
      where("examId", "==", examId),
      orderBy("isPinned", "desc"),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);
    const comments: Comment[] = [];

    snapshot.forEach((doc) => {
      const comment = parseCommentDocument(doc.id, doc.data());
      if (comment) {
        comments.push(comment);
      }
    });

    return comments;
  } catch (error) {
    console.error("Error fetching comments:", error);
    return [];
  }
}

/**
 * Add a reply to a comment
 */
export async function addReply(
  commentId: string,
  userId: string,
  userName: string,
  userAvatar: string | undefined,
  text: string
): Promise<Reply | null> {
  try {
    // Add the reply
    const docRef = await addDoc(collection(db, REPLIES_COLLECTION), {
      commentId,
      userId,
      userName,
      userAvatar,
      text,
      createdAt: new Date(),
      likesCount: 0,
    });

    // Increment reply count on the comment
    await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {
      replyCount: increment(1),
    });

    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    return parseReplyDocument(docRef.id, docSnap.data());
  } catch (error) {
    console.error("Error adding reply:", error);
    return null;
  }
}

/**
 * Get replies for a comment
 */
export async function getReplies(commentId: string): Promise<Reply[]> {
  try {
    const q = query(
      collection(db, REPLIES_COLLECTION),
      where("commentId", "==", commentId),
      orderBy("createdAt", "asc")
    );

    const snapshot = await getDocs(q);
    const replies: Reply[] = [];

    snapshot.forEach((doc) => {
      const reply = parseReplyDocument(doc.id, doc.data());
      if (reply) {
        replies.push(reply);
      }
    });

    return replies;
  } catch (error) {
    console.error("Error fetching replies:", error);
    return [];
  }
}

/**
 * Like a comment
 */
export async function likeComment(
  commentId: string,
  userId: string
): Promise<boolean> {
  try {
    // Check if user already liked the comment
    const likeQuery = query(
      collection(db, COMMENT_LIKES_COLLECTION),
      where("commentId", "==", commentId),
      where("userId", "==", userId)
    );

    const likeSnapshot = await getDocs(likeQuery);

    if (!likeSnapshot.empty) {
      // User already liked, unlike it
      const likeDoc = likeSnapshot.docs[0];
      await deleteDoc(doc(db, COMMENT_LIKES_COLLECTION, likeDoc.id));
      await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {
        likesCount: increment(-1),
      });
      return false;
    }

    // Add like
    await addDoc(collection(db, COMMENT_LIKES_COLLECTION), {
      commentId,
      userId,
      createdAt: new Date(),
    });

    await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {
      likesCount: increment(1),
    });

    return true;
  } catch (error) {
    console.error("Error liking comment:", error);
    return false;
  }
}

/**
 * Check if user liked a comment
 */
export async function didUserLikeComment(
  commentId: string,
  userId: string
): Promise<boolean> {
  try {
    const q = query(
      collection(db, COMMENT_LIKES_COLLECTION),
      where("commentId", "==", commentId),
      where("userId", "==", userId)
    );

    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error("Error checking like status:", error);
    return false;
  }
}

/**
 * Delete a comment (user's own or admin)
 */
export async function deleteComment(commentId: string): Promise<boolean> {
  try {
    // Delete all replies
    const repliesQuery = query(
      collection(db, REPLIES_COLLECTION),
      where("commentId", "==", commentId)
    );

    const repliesSnapshot = await getDocs(repliesQuery);
    for (const replyDoc of repliesSnapshot.docs) {
      await deleteDoc(doc(db, REPLIES_COLLECTION, replyDoc.id));
    }

    // Delete all likes
    const likesQuery = query(
      collection(db, COMMENT_LIKES_COLLECTION),
      where("commentId", "==", commentId)
    );

    const likesSnapshot = await getDocs(likesQuery);
    for (const likeDoc of likesSnapshot.docs) {
      await deleteDoc(doc(db, COMMENT_LIKES_COLLECTION, likeDoc.id));
    }

    // Delete the comment
    await deleteDoc(doc(db, COMMENTS_COLLECTION, commentId));

    return true;
  } catch (error) {
    console.error("Error deleting comment:", error);
    return false;
  }
}

/**
 * Pin a comment (admin only)
 */
export async function pinComment(commentId: string, isPinned: boolean): Promise<boolean> {
  try {
    await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {
      isPinned,
    });
    return true;
  } catch (error) {
    console.error("Error pinning comment:", error);
    return false;
  }
}

/**
 * Mark comment as helpful (admin only)
 */
export async function markCommentHelpful(
  commentId: string,
  isHelpful: boolean
): Promise<boolean> {
  try {
    await updateDoc(doc(db, COMMENTS_COLLECTION, commentId), {
      isHelpful,
    });
    return true;
  } catch (error) {
    console.error("Error marking comment as helpful:", error);
    return false;
  }
}

/**
 * Subscribe to comments for an exam (real-time)
 */
export function subscribeToComments(
  examId: string,
  callback: (comments: Comment[]) => void,
  limitCount: number = 20
): () => void {
  const q = query(
    collection(db, COMMENTS_COLLECTION),
    where("examId", "==", examId),
    orderBy("isPinned", "desc"),
    orderBy("createdAt", "desc"),
    limit(limitCount)
  );

  const unsubscribe = onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const comments: Comment[] = [];
      snapshot.forEach((doc) => {
        const comment = parseCommentDocument(doc.id, doc.data());
        if (comment) {
          comments.push(comment);
        }
      });
      callback(comments);
    },
    (error) => {
      console.error("Error subscribing to comments:", error);
    }
  );

  return unsubscribe;
}

/**
 * Subscribe to replies for a comment (real-time)
 */
export function subscribeToReplies(
  commentId: string,
  callback: (replies: Reply[]) => void
): () => void {
  const q = query(
    collection(db, REPLIES_COLLECTION),
    where("commentId", "==", commentId),
    orderBy("createdAt", "asc")
  );

  const unsubscribe = onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const replies: Reply[] = [];
      snapshot.forEach((doc) => {
        const reply = parseReplyDocument(doc.id, doc.data());
        if (reply) {
          replies.push(reply);
        }
      });
      callback(replies);
    },
    (error) => {
      console.error("Error subscribing to replies:", error);
    }
  );

  return unsubscribe;
}
