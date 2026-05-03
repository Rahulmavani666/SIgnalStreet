"use client";

import Link from "next/link";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";
import { useTheme } from "@/lib/theme-context";

type DashboardHeaderProps = {
  userEmail?: string | null;
  onSignOut: () => void;
};

export function DashboardHeader({ userEmail, onSignOut }: DashboardHeaderProps) {
  const { isDark } = useTheme();
  const border = isDark ? "border-white/[0.06]" : "border-neutral-200/80";
  const bar = isDark ? "bg-[#0c0c0e]/85" : "bg-[#fafafa]/85";

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-500 ${border} ${bar}`}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-6">
          <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-900 text-xs font-semibold tracking-tight text-white dark:bg-white dark:text-neutral-900">
              SS
            </span>
            <span className="text-[15px] font-semibold tracking-tight">SignalStreet</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            <Link
              href="/dashboard"
              className={`rounded-full px-3 py-2 text-[13px] font-medium transition-colors ${
                isDark ? "bg-white/[0.06] text-white" : "bg-neutral-900 text-white"
              }`}
            >
              Alerts
            </Link>
            <Link
              href="/landing"
              className={`rounded-full px-3 py-2 text-[13px] font-medium transition-colors ${
                isDark ? "text-neutral-400 hover:bg-white/[0.06] hover:text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              }`}
            >
              Marketing
            </Link>
          </nav>
        </div>

        <div className="flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3">
          {userEmail ? (
            <span
              className={`hidden max-w-[200px] truncate text-sm md:inline ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
              title={userEmail}
            >
              {userEmail}
            </span>
          ) : null}
          <LandingThemeToggle />
          <button
            type="button"
            onClick={onSignOut}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              isDark
                ? "border border-white/15 text-neutral-200 hover:bg-white/[0.06]"
                : "border border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50"
            }`}
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
