"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/lib/theme-context";
import { AuthHeader } from "@/components/app/AuthHeader";

export default function SignupPage() {
  const { user, loading, signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const { isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    if (!loading && user) router.push("/dashboard");
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password);
      setSuccess("Check your email to confirm your account.");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setTimeout(() => router.push("/auth/login"), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign up. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed with Google. Please try again.");
      setIsGoogleLoading(false);
    }
  };

  const surface = isDark ? "bg-[#0c0c0e] text-neutral-100" : "bg-[#fafafa] text-neutral-900";
  const card = isDark
    ? "border-white/[0.08] bg-[#121214]"
    : "border-neutral-200/90 bg-white shadow-sm";
  const input = isDark
    ? "border-white/10 bg-white/[0.04] text-neutral-100 placeholder:text-neutral-500 focus:border-white/25 focus:ring-white/10"
    : "border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-neutral-900/10";
  const label = isDark ? "text-neutral-400" : "text-neutral-600";

  if (loading) {
    return (
      <div className={`flex min-h-screen items-center justify-center ${surface}`}>
        <motion.div
          className={`h-9 w-9 rounded-full border-2 border-neutral-300 border-t-transparent dark:border-neutral-600 dark:border-t-transparent`}
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={{ duration: 0.85, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${surface}`}>
      {!isDark ? (
        <div
          className="pointer-events-none fixed inset-0 -z-10 opacity-100 transition-opacity duration-500"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(250,250,250,1) 50%, rgba(250,250,250,1) 100%)",
          }}
        />
      ) : null}

      <AuthHeader />

      <div className="mx-auto flex max-w-md flex-col px-5 pb-16 pt-10 sm:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 text-center"
        >
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.65rem]">Create account</h1>
          <p className={`mt-2 text-[15px] ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
            One deduplicated alert per headline — same stack as production.
          </p>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.05, ease: [0.22, 1, 0.36, 1] }}
          className={`rounded-2xl border p-8 ${card}`}
        >
          {error ? (
            <div
              role="alert"
              className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
                isDark
                  ? "border-rose-500/30 bg-rose-950/40 text-rose-100"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              {error}
            </div>
          ) : null}

          {success ? (
            <div
              role="status"
              className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
                isDark
                  ? "border-emerald-500/30 bg-emerald-950/35 text-emerald-100"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
              }`}
            >
              {success}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className={`mb-2 block text-sm font-medium ${label}`}>
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full rounded-xl border px-4 py-2.5 text-[15px] outline-none ring-2 ring-transparent transition-colors focus:ring-offset-0 ${input}`}
              />
            </div>

            <div>
              <label htmlFor="password" className={`mb-2 block text-sm font-medium ${label}`}>
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-xl border px-4 py-2.5 text-[15px] outline-none ring-2 ring-transparent transition-colors focus:ring-offset-0 ${input}`}
              />
              <p className={`mt-1.5 text-xs ${isDark ? "text-neutral-500" : "text-neutral-500"}`}>
                At least 8 characters.
              </p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className={`mb-2 block text-sm font-medium ${label}`}>
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full rounded-xl border px-4 py-2.5 text-[15px] outline-none ring-2 ring-transparent transition-colors focus:ring-offset-0 ${input}`}
              />
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={reduceMotion ? {} : { scale: 1.01 }}
              whileTap={reduceMotion ? {} : { scale: 0.99 }}
              className="w-full rounded-full bg-neutral-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {isLoading ? "Creating…" : "Create account"}
            </motion.button>
          </form>

          <div className="mt-6 flex items-center gap-4">
            <div className={`h-px flex-1 ${isDark ? "bg-white/10" : "bg-neutral-200"}`} />
            <span className={`text-xs font-medium uppercase tracking-wider ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>
              or
            </span>
            <div className={`h-px flex-1 ${isDark ? "bg-white/10" : "bg-neutral-200"}`} />
          </div>

          <motion.button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            whileHover={reduceMotion ? {} : { scale: 1.01 }}
            whileTap={reduceMotion ? {} : { scale: 0.99 }}
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
              isDark
                ? "border-white/15 bg-white text-neutral-900 hover:bg-neutral-100"
                : "border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50"
            }`}
          >
            <GoogleGlyph />
            {isGoogleLoading ? "Continuing…" : "Sign up with Google"}
          </motion.button>

          <p className={`mt-8 border-t pt-6 text-center text-sm ${isDark ? "border-white/[0.08] text-neutral-400" : "border-neutral-100 text-neutral-600"}`}>
            Already registered?{" "}
            <Link
              href="/auth/login"
              className={`font-semibold ${isDark ? "text-white hover:underline" : "text-neutral-900 hover:underline"}`}
            >
              Sign in
            </Link>
          </p>
        </motion.div>

        <ul
          className={`mt-10 space-y-3 border-t pt-10 text-sm ${isDark ? "border-white/[0.08] text-neutral-400" : "border-neutral-200/80 text-neutral-600"}`}
        >
          {[
            "Watchlist-driven alerts only",
            "Postgres-enforced deduplication",
            "Dashboard refreshes every 10s",
          ].map((line) => (
            <li key={line} className="flex gap-3">
              <span className={`font-semibold ${isDark ? "text-neutral-500" : "text-neutral-400"}`}>—</span>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}
