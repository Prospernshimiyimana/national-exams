"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { UserRole } from "@/lib/auth";

export default function RequireAuth({
  children,
  role,
  redirectTo,
  redirectMessage,
}: {
  children: React.ReactNode;
  role?: UserRole;
  redirectTo?: string;
  redirectMessage?: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const isMounted = useRef(false);
  const hasRedirected = useRef(false);

  // Mark component as mounted after first render
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      hasRedirected.current = false;
    };
  }, []);

  useEffect(() => {
    // Skip if component is not mounted or already redirected
    if (!isMounted.current || hasRedirected.current) return;
    
    // Skip if still loading auth state
    if (loading) return;

    const authorized = Boolean(user && (!role || user.role === role));

    if (!authorized) {
      hasRedirected.current = true;
      
      // Use window.location directly to avoid router initialization issues
      if (user) {
        // User is logged in but doesn't have the required role
        window.location.href = "/";
      } else {
        // User is not logged in, redirect to login with optional message
        const loginPath = redirectTo
          ? `/login?redirect=${encodeURIComponent(redirectTo)}${redirectMessage ? `&message=${encodeURIComponent(redirectMessage)}` : ""}`
          : "/login";
        window.location.href = loginPath;
      }
    }
  }, [user, role, loading, redirectTo, redirectMessage]);

  // Calculate authorization for rendering
  const authorized = Boolean(user && (!role || user.role === role));

  if (loading || !authorized) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-gray-400" aria-hidden />
      </div>
    );
  }

  return <>{children}</>;
}
