"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { lazy, Suspense, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/lib/theme-context";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { SectionSkeleton } from "@/components/landing/SectionSkeleton";

const FeatureSection = lazy(() => import("@/components/FeatureSection"));
const FooterSection = lazy(() => import("@/components/FooterSection"));
const HeroPreview = lazy(() => import("@/components/landing/HeroPreview"));

export default function LandingPage() {
  const { user, loading } = useAuth();
  const { isDark } = useTheme();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!loading && user) router.push("/dashboard");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div
        className={`flex min-h-screen items-center justify-center transition-colors duration-500 ${
          isDark ? "bg-[#0c0c0e] text-neutral-200" : "bg-[#fafafa] text-neutral-800"
        }`}
      >
        <motion.div
          className={`h-9 w-9 rounded-full border-2 border-neutral-300 border-t-transparent dark:border-neutral-600 dark:border-t-transparent`}
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={{ duration: 0.85, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  const surface = isDark
    ? "bg-[#0c0c0e] text-neutral-100"
    : "bg-[#fafafa] text-neutral-900";

  const subtleBorder = isDark ? "border-white/[0.08]" : "border-neutral-200/90";

  return (
    <div className={`min-h-screen transition-colors duration-500 ${surface}`}>
      {/* Quiet background — light: soft lift at top only; dark: flat charcoal */}
      <div
        className={`pointer-events-none fixed inset-0 -z-10 transition-opacity duration-500 ${
          isDark ? "opacity-0" : "opacity-100"
        }`}
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(250,250,250,1) 45%, rgba(250,250,250,1) 100%)",
        }}
      />

      <LandingNavbar />

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 sm:pt-20 lg:pb-28 lg:pt-24">
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-16">
            <div>
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-medium ${subtleBorder} ${
                  isDark ? "text-neutral-400" : "text-neutral-600"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
                News → events → alerts
              </motion.p>

              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.04 }}
                className="max-w-xl text-[2.35rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl sm:leading-[1.06]"
              >
                Fewer tabs.
                <span className="mt-1 block text-neutral-500 dark:text-neutral-400">
                  Clearer headlines on the tickers you track.
                </span>
              </motion.h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.1 }}
                className={`mt-6 max-w-md text-[17px] leading-relaxed ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
              >
                SignalStreet ingests headlines, scores sentiment and impact, then raises one alert per story — so your feed doesn&apos;t repeat the same filing five times.
              </motion.p>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.16 }}
                className="mt-9 flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/auth/signup"
                  className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                >
                  Start free
                </Link>
                <Link
                  href="/auth/login"
                  className={`rounded-full border px-6 py-2.5 text-sm font-semibold transition-colors ${subtleBorder} ${
                    isDark
                      ? "text-neutral-200 hover:bg-white/[0.05]"
                      : "border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50"
                  }`}
                >
                  View dashboard
                </Link>
              </motion.div>

              <motion.ul
                id="how"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduceMotion ? 0 : 0.22, duration: 0.5 }}
                className={`scroll-mt-28 mt-14 max-w-md space-y-3 border-t pt-10 text-sm ${subtleBorder} ${
                  isDark ? "text-neutral-500" : "text-neutral-600"
                }`}
              >
                <li className="flex gap-3">
                  <span className={`font-semibold ${isDark ? "text-neutral-300" : "text-neutral-800"}`}>01</span>
                  <span>Add symbols to your watchlist.</span>
                </li>
                <li className="flex gap-3">
                  <span className={`font-semibold ${isDark ? "text-neutral-300" : "text-neutral-800"}`}>02</span>
                  <span>We normalize titles and collapse duplicates at the database.</span>
                </li>
                <li className="flex gap-3">
                  <span className={`font-semibold ${isDark ? "text-neutral-300" : "text-neutral-800"}`}>03</span>
                  <span>You read ranked alerts — not raw headline dumps.</span>
                </li>
              </motion.ul>
            </div>

            <div id="live-feed" className="scroll-mt-28">
              <Suspense
                fallback={
                  <SectionSkeleton className="min-h-[340px] w-full rounded-2xl border border-neutral-200/80 dark:border-white/[0.08]" />
                }
              >
                <HeroPreview isDark={isDark} />
              </Suspense>
            </div>
          </div>
        </section>

        <div id="product" className="scroll-mt-28">
          <Suspense
            fallback={
              <div className="mx-auto max-w-6xl space-y-4 px-5 py-16 sm:px-8">
                <SectionSkeleton className="h-8 w-48" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <SectionSkeleton className="h-40" />
                  <SectionSkeleton className="h-40" />
                  <SectionSkeleton className="h-40 sm:col-span-2 lg:col-span-1" />
                </div>
              </div>
            }
          >
            <FeatureSection isDark={isDark} />
          </Suspense>
        </div>

        <section id="pricing" className="mx-auto scroll-mt-28 max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5 }}
            className={`rounded-2xl border px-8 py-14 text-center sm:px-12 ${subtleBorder} ${
              isDark ? "bg-[#121214]" : "bg-white"
            }`}
          >
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Paper-trade the workflow first
            </h2>
            <p
              className={`mx-auto mt-3 max-w-lg text-[15px] leading-relaxed ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
            >
              Build a watchlist, watch alerts arrive in the dashboard, and tune what matters — no boilerplate pricing grid yet.
            </p>
            <Link
              href="/auth/signup"
              className="mt-8 inline-flex rounded-full bg-neutral-900 px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              Open an account
            </Link>
          </motion.div>
        </section>

        <Suspense
          fallback={<SectionSkeleton className="mx-auto mb-16 h-28 max-w-6xl rounded-xl border border-neutral-200/80 dark:border-white/[0.08]" />}
        >
          <FooterSection isDark={isDark} />
        </Suspense>
      </main>
    </div>
  );
}
