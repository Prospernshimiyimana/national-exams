import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";

const USERS_COLLECTION = "users";

export interface RecentUser {
  uid: string;
  email: string;
  role: "admin" | "user";
  createdAt?: string;
}

export function useUserCount() {
  const [count, setCount] = useState<number>(0);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(usersRef, orderBy("createdAt", "desc"), limit(5));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const users: RecentUser[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          users.push({
            uid: doc.id,
            email: data.email || "Unknown",
            role: data.role || "user",
            createdAt: data.createdAt,
          });
        });
        setRecentUsers(users);
        setCount(snapshot.size);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching user count:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  return { count, recentUsers, loading };
}
