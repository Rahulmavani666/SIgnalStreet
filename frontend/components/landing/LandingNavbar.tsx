"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/lib/theme-context";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Pipeline", href: "#how" },
  { label: "Live feed", href: "#live-feed" },
  { label: "Pricing", href: "#pricing" },
  { label: "Security", href: "#security" },
  { label: "Dashboard", href: "/dashboard" },
] as const;

export function LandingNavbar() {
  const { isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const border = isDark ? "border-white/[0.06]" : "border-neutral-200/80";
  const barBg = isDark ? "bg-[#0c0c0e]/80" : "bg-[#fafafa]/85";
  const linkClass = `text-[13px] font-medium tracking-wide transition-colors ${
    isDark
      ? "text-neutral-400 hover:text-white"
      : "text-neutral-600 hover:text-neutral-900"
  }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-500 ${border} ${barBg}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 sm:py-4">
        <Link href="/landing" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-xs font-semibold tracking-tight text-white dark:bg-white dark:text-neutral-900">
            SS
          </span>
          <span className="text-[15px] font-semibold tracking-tight">SignalStreet</span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
              className={`rounded-full px-3 py-2 ${linkClass}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LandingThemeToggle />
          <Link
            href="/auth/login"
            className={`hidden text-sm font-medium transition-colors md:inline ${isDark ? "text-neutral-300 hover:text-white" : "text-neutral-700 hover:text-neutral-900"}`}
          >
            Sign in
          </Link>
          <Link
            href="/auth/signup"
            className="hidden rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition-transform hover:bg-neutral-800 active:scale-[0.98] dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 sm:inline-flex"
          >
            Create account
          </Link>

          <button
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors lg:hidden ${
              isDark
                ? "border-white/10 bg-white/[0.04] text-neutral-200 hover:bg-white/[0.08]"
                : "border-neutral-200 bg-white text-neutral-800 shadow-sm hover:bg-neutral-50"
            }`}
            aria-expanded={mobileOpen}
            aria-controls="landing-mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((o) => !o)}
          >
            <MenuIcon open={mobileOpen} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              id="landing-mobile-nav"
              role="dialog"
              aria-modal="true"
              initial={reduceMotion ? false : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className={`fixed left-4 right-4 top-[4.25rem] z-40 max-h-[min(70vh,520px)] overflow-y-auto rounded-2xl border p-2 shadow-2xl lg:hidden ${
                isDark
                  ? "border-white/[0.1] bg-[#141416]/95 backdrop-blur-xl"
                  : "border-neutral-200/90 bg-white/95 backdrop-blur-xl"
              }`}
            >
              <nav className="flex flex-col p-2" aria-label="Mobile">
                {NAV_LINKS.map((item, i) => (
                  <motion.a
                    key={item.href + item.label}
                    href={item.href}
                    initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reduceMotion ? 0 : i * 0.04 }}
                    className={`rounded-xl px-4 py-3.5 text-[15px] font-medium ${
                      isDark
                        ? "text-neutral-200 hover:bg-white/[0.06]"
                        : "text-neutral-800 hover:bg-neutral-100"
                    }`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </motion.a>
                ))}
                <div
                  className={`my-2 h-px ${isDark ? "bg-white/[0.08]" : "bg-neutral-200"}`}
                />
                <Link
                  href="/auth/login"
                  className={`rounded-xl px-4 py-3.5 text-[15px] font-medium ${
                    isDark ? "text-neutral-300 hover:bg-white/[0.06]" : "text-neutral-700 hover:bg-neutral-100"
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/auth/signup"
                  className="mt-1 rounded-xl bg-neutral-900 px-4 py-3.5 text-center text-[15px] font-semibold text-white dark:bg-white dark:text-neutral-900"
                  onClick={() => setMobileOpen(false)}
                >
                  Create account
                </Link>
              </nav>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  const t = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <span className="relative flex h-5 w-5 items-center justify-center" aria-hidden>
      <motion.span
        className="absolute h-0.5 w-5 rounded-full bg-current"
        animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -6 }}
        transition={t}
      />
      <motion.span
        className="absolute h-0.5 w-5 rounded-full bg-current"
        animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.14 }}
      />
      <motion.span
        className="absolute h-0.5 w-5 rounded-full bg-current"
        animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 6 }}
        transition={t}
      />
    </span>
  );
}
