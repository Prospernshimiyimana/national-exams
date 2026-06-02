"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import type { AppUser } from "@/lib/auth";

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  error: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        const { watchAuthState } = await import("@/lib/auth");
        unsubscribe = watchAuthState(
          (nextUser) => {
            if (isMounted.current) {
              setUser(nextUser);
              setLoading(false);
              setError(null);
            }
          },
          (authError) => {
            if (isMounted.current) {
              setError(authError.message);
              setLoading(false);
            }
          }
        );
      } catch (authError) {
        if (isMounted.current) {
          setError(
            authError instanceof Error
              ? authError.message
              : "Could not initialize authentication."
          );
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted.current = false;
      unsubscribe?.();
    };
  }, []);

  const value = useMemo(
    () => ({ user, loading, error }),
    [error, loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
