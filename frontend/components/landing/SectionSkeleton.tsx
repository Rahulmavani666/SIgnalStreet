"use client";

export function SectionSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-xl bg-neutral-100/80 dark:bg-white/[0.06] ${className}`}
    />
  );
}
