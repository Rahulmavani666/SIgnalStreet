"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/lib/theme-context";
import { DashboardHeader } from "@/components/app/DashboardHeader";
import { AlertCard } from "@/components/AlertCard";
import type { Alert } from "@/components/AlertCard";

const API_URL =
  process.env.NEXT_PUBLIC_ALERTS_API_URL ?? "http://localhost:3000/alerts";
const REFRESH_INTERVAL_MS = 10_000;
const ALERTS_PER_PAGE = 50;

interface AlertsApiResponse {
  data: Alert[];
  count: number;
  hasMore: boolean;
}

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const { isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.push("/landing");
  }, [user, loading, router]);

  useEffect(() => {
    let isMounted = true;
    let intervalId: ReturnType<typeof setInterval>;

    async function fetchAlerts() {
      try {
        setError(null);
        const url = new URL(API_URL);
        url.searchParams.append("offset", "0");
        url.searchParams.append("limit", ALERTS_PER_PAGE.toString());

        const response = await fetch(url.toString(), {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

        const data: unknown = await response.json();
        console.log("SignalStreet alerts API response:", data);

        if (!isMounted) return;

        if (
          typeof data === "object" &&
          data !== null &&
          "data" in data &&
          Array.isArray((data as AlertsApiResponse).data)
        ) {
          const typedData = data as AlertsApiResponse;
          setAlerts(typedData.data);
          setTotalCount(typedData.count);
        } else if (Array.isArray(data)) {
          setAlerts(data as Alert[]);
          setTotalCount((data as Alert[]).length);
        } else {
          console.error("Unexpected API response format:", data);
          setAlerts([]);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error fetching alerts:", err);
          setError(err instanceof Error ? err.message : "Failed to fetch alerts");
          setAlerts([]);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchAlerts();
    intervalId = setInterval(fetchAlerts, REFRESH_INTERVAL_MS);
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const { highImpact, mediumImpact, lowImpact } = useMemo(() => {
    return {
      highImpact: alerts.filter((a) => a.message?.includes?.("High") ?? false),
      mediumImpact: alerts.filter((a) => a.message?.includes?.("Medium") ?? false),
      lowImpact: alerts.filter((a) => a.message?.includes?.("Low") ?? false),
    };
  }, [alerts]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/landing");
  };

  const surface = isDark ? "bg-[#0c0c0e] text-neutral-100" : "bg-[#fafafa] text-neutral-900";
  const muted = isDark ? "text-neutral-400" : "text-neutral-600";
  const panel = isDark ? "border-white/[0.08] bg-[#121214]" : "border-neutral-200/90 bg-white shadow-sm";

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
              "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(250,250,250,1) 45%, rgba(250,250,250,1) 100%)",
          }}
        />
      ) : null}

      <DashboardHeader userEmail={user?.email} onSignOut={handleSignOut} />

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-12">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-10"
        >
          <p className={`text-xs font-semibold uppercase tracking-wider ${muted}`}>Alerts</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-[2rem]">Your feed</h1>
          <div className={`mt-3 flex flex-wrap items-center gap-2 text-sm ${muted}`}>
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            <span>
              {totalCount} total · refreshes every {REFRESH_INTERVAL_MS / 1000}s
            </span>
          </div>
        </motion.div>

        {error ? (
          <div
            role="alert"
            className={`mb-8 rounded-2xl border px-4 py-4 text-sm ${
              isDark
                ? "border-rose-500/30 bg-rose-950/35 text-rose-100"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className={`flex flex-col items-center justify-center rounded-2xl border py-16 ${panel}`}>
            <motion.div
              className={`mb-4 h-9 w-9 rounded-full border-2 border-neutral-300 border-t-transparent dark:border-neutral-600 dark:border-t-transparent`}
              animate={reduceMotion ? {} : { rotate: 360 }}
              transition={{ duration: 0.85, repeat: Infinity, ease: "linear" }}
            />
            <p className={muted}>Loading alerts…</p>
          </div>
        ) : alerts.length === 0 ? (
          <div className={`rounded-2xl border px-6 py-14 text-center ${panel}`}>
            <p className={`text-[15px] leading-relaxed ${muted}`}>
              No alerts yet. Add symbols to your watchlist on the backend to see events here.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            <ImpactBlock
              title="High impact"
              count={highImpact.length}
              dotClass="bg-rose-500"
              titleClass={isDark ? "text-rose-300" : "text-rose-700"}
              borderClass={isDark ? "border-rose-500/50" : "border-rose-400"}
              alerts={highImpact}
              reduceMotion={!!reduceMotion}
            />
            <ImpactBlock
              title="Medium impact"
              count={mediumImpact.length}
              dotClass="bg-amber-500"
              titleClass={isDark ? "text-amber-200" : "text-amber-800"}
              borderClass={isDark ? "border-amber-500/45" : "border-amber-400"}
              alerts={mediumImpact}
              reduceMotion={!!reduceMotion}
            />
            <ImpactBlock
              title="Low impact"
              count={lowImpact.length}
              dotClass="bg-emerald-500"
              titleClass={isDark ? "text-emerald-300" : "text-emerald-800"}
              borderClass={isDark ? "border-emerald-500/45" : "border-emerald-500"}
              alerts={lowImpact}
              limit={10}
              reduceMotion={!!reduceMotion}
            />
          </div>
        )}
      </main>
    </div>
  );
}

function ImpactBlock({
  title,
  count,
  dotClass,
  titleClass,
  borderClass,
  alerts,
  limit,
  reduceMotion,
}: {
  title: string;
  count: number;
  dotClass: string;
  titleClass: string;
  borderClass: string;
  alerts: Alert[];
  limit?: number;
  reduceMotion: boolean;
}) {
  if (count === 0) return null;
  const shown = limit ? alerts.slice(0, limit) : alerts;
  const extra = limit && alerts.length > limit ? alerts.length - limit : 0;

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <h2 className={`flex items-center gap-2 text-sm font-semibold uppercase tracking-wider ${titleClass}`}>
        <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden />
        {title}{" "}
        <span className="font-normal opacity-80">({count})</span>
      </h2>
      <div className={`space-y-3 border-l-2 pl-5 ${borderClass}`}>
        {shown.map((alert) => (
          <AlertCard key={alert.id} alert={alert} />
        ))}
        {extra > 0 ? (
          <p className="pt-1 text-sm text-neutral-500 dark:text-neutral-400">+{extra} more in this band</p>
        ) : null}
      </div>
    </motion.section>
  );
}
