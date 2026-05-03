"use client";

import Link from "next/link";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";
import { useTheme } from "@/lib/theme-context";

export function AuthHeader() {
  const { isDark } = useTheme();
  const border = isDark ? "border-white/[0.06]" : "border-neutral-200/80";
  const bar = isDark ? "bg-[#0c0c0e]/85" : "bg-[#fafafa]/85";

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-500 ${border} ${bar}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link href="/landing" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-xs font-semibold tracking-tight text-white dark:bg-white dark:text-neutral-900">
            SS
          </span>
          <span className="text-[15px] font-semibold tracking-tight">SignalStreet</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/landing"
            className={`text-sm font-medium transition-colors ${
              isDark ? "text-neutral-400 hover:text-white" : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            ← Site
          </Link>
          <LandingThemeToggle />
        </div>
      </div>
    </header>
  );
}
