"use client";

import { motion, useReducedMotion } from "framer-motion";

type HeroPreviewProps = {
  isDark: boolean;
};

const rows = [
  {
    sym: "NVDA",
    title: "Supplier delay memo — shipment slip Q2",
    impact: "High",
    tone: "warn" as const,
    ago: "6m ago",
  },
  {
    sym: "JPM",
    title: "Fed speakers — yields drift lower",
    impact: "Med",
    tone: "neutral" as const,
    ago: "22m ago",
  },
  {
    sym: "XOM",
    title: "Energy desk notes softer crude spreads",
    impact: "Low",
    tone: "calm" as const,
    ago: "1h ago",
  },
];

export default function HeroPreview({ isDark }: HeroPreviewProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-2xl border shadow-sm ${
        isDark
          ? "border-white/[0.08] bg-[#141416]"
          : "border-neutral-200/90 bg-white"
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-5 py-3.5 text-xs font-medium tracking-wide ${
          isDark ? "border-white/[0.06] text-neutral-400" : "border-neutral-100 text-neutral-500"
        }`}
      >
        <span>Live feed</span>
        <span className={isDark ? "text-emerald-400/90" : "text-emerald-700"}>
          ● syncing
        </span>
      </div>

      <div className="space-y-0 divide-y divide-neutral-100 dark:divide-white/[0.06] px-2 py-2">
        {rows.map((row, i) => (
          <motion.div
            key={row.sym + row.title}
            initial={reduceMotion ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: reduceMotion ? 0 : 0.08 + i * 0.06,
              duration: 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`flex gap-4 px-3 py-3.5 transition-colors ${
              isDark ? "hover:bg-white/[0.03]" : "hover:bg-neutral-50"
            }`}
          >
            <span
              className={`w-14 shrink-0 pt-0.5 font-semibold tracking-tight ${
                isDark ? "text-neutral-200" : "text-neutral-800"
              }`}
            >
              {row.sym}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={`text-[0.9375rem] leading-snug ${
                  isDark ? "text-neutral-100" : "text-neutral-900"
                }`}
              >
                {row.title}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                <ImpactPill tone={row.tone} isDark={isDark} label={row.impact} />
                <span className={isDark ? "text-neutral-500" : "text-neutral-400"}>
                  {row.ago}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <p
        className={`border-t px-5 py-3 text-[11px] leading-relaxed ${
          isDark ? "border-white/[0.06] text-neutral-500" : "border-neutral-100 text-neutral-400"
        }`}
      >
        Each headline becomes one alert — duplicates collapse automatically.
      </p>
    </motion.div>
  );
}

function ImpactPill({
  tone,
  isDark,
  label,
}: {
  tone: "warn" | "neutral" | "calm";
  isDark: boolean;
  label: string;
}) {
  const styles = {
    warn: isDark
      ? "bg-rose-950/50 text-rose-200 ring-1 ring-rose-500/25"
      : "bg-rose-50 text-rose-800 ring-1 ring-rose-200/80",
    neutral: isDark
      ? "bg-amber-950/40 text-amber-100 ring-1 ring-amber-500/20"
      : "bg-amber-50 text-amber-900 ring-1 ring-amber-200/90",
    calm: isDark
      ? "bg-emerald-950/35 text-emerald-100 ring-1 ring-emerald-500/20"
      : "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200/80",
  } as const;

  return (
    <span className={`rounded-md px-2 py-0.5 font-semibold ${styles[tone]}`}>
      {label}
    </span>
  );
}
