"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function Home() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    let intervalId: ReturnType<typeof setInterval>;

    async function fetchAlerts() {
      try {
        setError(null);

        // Fetch with pagination
        const url = new URL(API_URL);
        url.searchParams.append("offset", "0");
        url.searchParams.append("limit", ALERTS_PER_PAGE.toString());

        const response = await fetch(url.toString(), {
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data: unknown = await response.json();
        console.log("SignalStreet alerts API response:", data);

        if (isMounted) {
          if (data && typeof data === "object" && "data" in data) {
            const result = data as AlertsApiResponse;
            setAlerts(Array.isArray(result.data) ? result.data : []);
            setTotalCount(result.count ?? 0);
          } else {
            // Fallback for legacy response format
            setAlerts(Array.isArray(data) ? (data as Alert[]) : []);
            setTotalCount((data as Alert[])?.length ?? 0);
          }
        }
      } catch (fetchError) {
        const message =
          fetchError instanceof Error
            ? fetchError.message
            : "Unknown fetch error";

        console.warn(`Failed to fetch SignalStreet alerts: ${message}`);

        if (isMounted) {
          setError(
            `Unable to load alerts from ${API_URL}. Make sure the backend is running.`
          );
          setAlerts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchAlerts();
    intervalId = setInterval(() => void fetchAlerts(), REFRESH_INTERVAL_MS);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const sortedAlerts = useMemo(
    () =>
      [...alerts].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [alerts]
  );

  const highImpactAlerts = useMemo(
    () => sortedAlerts.filter((alert) => alert.message.startsWith("🔴")),
    [sortedAlerts]
  );

  const mediumImpactAlerts = useMemo(
    () => sortedAlerts.filter((alert) => alert.message.startsWith("🟡")),
    [sortedAlerts]
  );

  const lowImpactAlerts = useMemo(
    () => sortedAlerts.filter((alert) => alert.message.startsWith("🟢")),
    [sortedAlerts]
  );

  return (
    <main className="dashboard">
      <section className="dashboard__shell">
        <header className="dashboard__header">
          <div>
            <p className="dashboard__eyebrow">Live market signals</p>
            <h1>SignalStreet Alerts</h1>
          </div>
          <div className="dashboard__status" aria-live="polite">
            <span>{totalCount} total alerts</span>
            <span className="dashboard__status-dot"></span>
            <span>Refreshes every 10s</span>
          </div>
        </header>

        {error ? (
          <div className="state state--error">
            <span>⚠️</span>
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="state">
            <span>⏳</span>
            Loading alerts...
          </div>
        ) : sortedAlerts.length === 0 && !error ? (
          <div className="state">
            <span>🔇</span>
            No alerts yet
          </div>
        ) : (
          <>
            {/* High Impact Section */}
            {highImpactAlerts.length > 0 && (
              <section className="alerts-section alerts-section--high">
                <h2 className="alerts-section__title">
                  🔴 High Impact ({highImpactAlerts.length})
                </h2>
                <div className="alerts-list alerts-list--high">
                  {highImpactAlerts.map((alert) => (
                    <AlertCard key={alert.id} alert={alert} />
                  ))}
                </div>
              </section>
            )}

            {/* Medium Impact Section */}
            {mediumImpactAlerts.length > 0 && (
              <section className="alerts-section alerts-section--medium">
                <h2 className="alerts-section__title">
                  🟡 Medium ({mediumImpactAlerts.length})
                </h2>
                <div className="alerts-list alerts-list--medium">
                  {mediumImpactAlerts.map((alert) => (
                    <AlertCard key={alert.id} alert={alert} />
                  ))}
                </div>
              </section>
            )}

            {/* Low Impact Section */}
            {lowImpactAlerts.length > 0 && (
              <section className="alerts-section alerts-section--low">
                <h2 className="alerts-section__title">
                  🟢 Low Impact ({lowImpactAlerts.length})
                </h2>
                <div className="alerts-list alerts-list--low">
                  {lowImpactAlerts.slice(0, 10).map((alert) => (
                    <AlertCard key={alert.id} alert={alert} />
                  ))}
                  {lowImpactAlerts.length > 10 && (
                    <div className="alerts-list__more">
                      +{lowImpactAlerts.length - 10} more low impact alerts
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </section>
    </main>
  );
}
