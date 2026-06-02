"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useRef, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { buttonTap, fadeInUp } from "@/lib/animations";

export default function AuthForm({
  mode,
  redirect,
}: {
  mode: "login" | "signup";
  redirect?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isMounted = useRef(false);
  const isLogin = mode === "login";

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isMounted.current) setError(null);

    if (!isLogin && password !== confirmPassword) {
      if (isMounted.current) setError("Passwords do not match.");
      return;
    }

    if (!isLogin && password.length < 6) {
      if (isMounted.current) setError("Password must be at least 6 characters.");
      return;
    }

    if (isMounted.current) setLoading(true);

    try {
      const auth = await import("@/lib/auth");
      const user = isLogin
        ? await auth.loginWithEmail(email, password)
        : await auth.signupWithEmail(email, password);

      // Handle redirect after login/signup
      if (isMounted.current) {
        const targetPath = redirect
          ? (redirect.startsWith("/") ? redirect : `/${redirect}`)
          : (user.role === "admin" ? "/admin" : "/");
        // Use window.location.href to avoid router initialization issues
        window.location.href = targetPath;
      }
    } catch (authError) {
      if (isMounted.current) {
        setError(
          authError instanceof Error
            ? authError.message
            : "Authentication failed."
        );
      }
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  return (
    <motion.div
      className="mx-auto w-full max-w-md px-4 py-10 sm:px-6 lg:px-8"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-gray-950">
          {isLogin ? "Welcome Back" : "Create Account"}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {isLogin
            ? "Login to access Rwanda Exams Hub"
            : "Create a standard user account. Admin roles are assigned in Firestore."}
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm outline-none transition focus:border-gray-300 focus:ring-2 focus:ring-gray-950/10"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm outline-none transition focus:border-gray-300 focus:ring-2 focus:ring-gray-950/10"
            />
          </div>

          {!isLogin && (
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm outline-none transition focus:border-gray-300 focus:ring-2 focus:ring-gray-950/10"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gray-950 text-sm font-semibold text-white shadow-md transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
            {...buttonTap}
          >
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {isLogin ? "Log in" : "Sign up"}
          </motion.button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          {isLogin ? "Need an account?" : "Already have an account?"}{" "}
          <Link
            href={isLogin ? "/signup" : "/login"}
            className="font-semibold text-gray-950 hover:underline"
          >
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
