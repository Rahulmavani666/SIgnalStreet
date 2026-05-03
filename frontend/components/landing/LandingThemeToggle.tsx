"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/lib/theme-context";

export function LandingThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className={`group relative isolate h-10 w-[4.125rem] shrink-0 overflow-hidden rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-inset transition-[box-shadow] duration-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:shadow-black/50 dark:ring-white/[0.14] ${
        isDark ? "focus-visible:outline-amber-400/70" : "focus-visible:outline-sky-500/70 ring-black/[0.07]"
      }`}
    >
      {/* Day sky track */}
      <motion.div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-amber-50/95 via-white to-sky-100/90"
        initial={false}
        animate={{ opacity: isDark ? 0 : 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Night track */}
      <motion.div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1e1b4b] via-[#12122a] to-[#0a0a12]"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Subtle stars (dark) */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.4 }}
      >
        <span className="absolute left-[18%] top-[22%] h-0.5 w-0.5 rounded-full bg-white/70 shadow-[0_0_6px_1px_rgba(255,255,255,0.35)]" />
        <span className="absolute left-[52%] top-[18%] h-px w-px rounded-full bg-white/90" />
        <span className="absolute left-[72%] top-[35%] h-0.5 w-0.5 rounded-full bg-white/50" />
        <span className="absolute left-[28%] top-[58%] h-px w-px rounded-full bg-white/60" />
        <span className="absolute left-[84%] top-[52%] h-px w-px rounded-full bg-white/80" />
      </motion.div>

      {/* Rim light */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ${
          isDark ? "ring-white/[0.12]" : "ring-amber-200/40"
        }`}
      />

      {/* Faded sun / moon anchors */}
      <span
        className={`pointer-events-none absolute left-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center transition-opacity duration-300 ${
          isDark ? "opacity-[0.22]" : "opacity-55"
        }`}
        aria-hidden
      >
        <SunGlyph className="h-4 w-4 text-amber-500" />
      </span>
      <span
        className={`pointer-events-none absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center transition-opacity duration-300 ${
          isDark ? "opacity-70" : "opacity-[0.18]"
        }`}
        aria-hidden
      >
        <MoonGlyph className="h-3.5 w-3.5 text-amber-200/90" />
      </span>

      {/* Thumb */}
      <motion.span
        layout={!reduceMotion}
        initial={false}
        animate={{ x: isDark ? 30 : 4 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 480, damping: 32, mass: 0.7 }
        }
        className="absolute left-0 top-1/2 flex h-[1.875rem] w-[1.875rem] -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-black/[0.06] dark:bg-gradient-to-b dark:from-slate-100 dark:to-slate-200 dark:shadow-[0_2px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.5)] dark:ring-white/25"
      >
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
          className="flex items-center justify-center"
        >
          {isDark ? (
            <MoonGlyph className="h-3.5 w-3.5 text-indigo-950" />
          ) : (
            <SunGlyph className="h-4 w-4 text-amber-500" />
          )}
        </motion.span>
      </motion.span>

      <span className="sr-only">Toggle theme</span>
    </button>
  );
}

function SunGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M12 2.5v2M12 19.5v2M4.5 12H2.5M21.5 12H19.5M5.64 5.64l-1.41 1.41M19.78 19.78l-1.41 1.41M5.64 18.36l-1.41-1.41M19.78 4.22l-1.41-1.41"
      />
    </svg>
  );
}

function MoonGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M11.75 3.5a8.75 8.75 0 108.75 10.32 7 7 0 01-8.75-10.32z" />
    </svg>
  );
}
