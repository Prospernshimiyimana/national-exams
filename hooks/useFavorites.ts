import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getUserFavorites, isExamSaved, saveExamToFavorites, removeExamFromFavorites } from "@/lib/favorites";
import type { Exam } from "@/types/exam";

export function useFavorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load user favorites
  useEffect(() => {
    let active = true;

    const loadFavorites = async () => {
      if (!user) {
        if (active) {
          setFavorites([]);
          setLoading(false);
          setError(null);
        }
        return;
      }

      try {
        setLoading(true);
        const result = await getUserFavorites(user.uid);
        if (active) {
          setFavorites(result.exams);
          setError(result.error || null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load favorites");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadFavorites();

    return () => {
      active = false;
    };
  }, [user]);

  // Check if an exam is saved
  const isFavorite = async (examId: string): Promise<boolean> => {
    if (!user) return false;
    return isExamSaved(user.uid, examId);
  };

  // Save exam to favorites
  const addToFavorites = async (exam: Exam): Promise<boolean> => {
    if (!user) return false;

    try {
      const result = await saveExamToFavorites(user.uid, exam);
      if (result.success) {
        setFavorites((prev) => [...prev, exam]);
        return true;
      }
      setError(result.error || "Failed to save exam");
      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save exam");
      return false;
    }
  };

  // Remove exam from favorites
  const removeFromFavorites = async (examId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const result = await removeExamFromFavorites(user.uid, examId);
      if (result.success) {
        setFavorites((prev) => prev.filter((exam) => exam.id !== examId));
        return true;
      }
      setError(result.error || "Failed to remove exam");
      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove exam");
      return false;
    }
  };

  // Toggle favorite status
  const toggleFavorite = async (exam: Exam): Promise<boolean> => {
    const isSaved = await isFavorite(exam.id);
    if (isSaved) {
      return removeFromFavorites(exam.id);
    } else {
      return addToFavorites(exam);
    }
  };

  return {
    favorites,
    loading,
    error,
    isFavorite,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
  };
}
