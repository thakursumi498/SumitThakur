"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { PortfolioAnalyticsConfig } from "@/config/analytics";
import { isAnalyticsOptedOut } from "@/lib/analytics/client";

const Analytics = dynamic(() => import("@vercel/analytics/next").then((mod) => mod.Analytics), {
  ssr: false,
});
const SpeedInsights = dynamic(
  () => import("@vercel/speed-insights/next").then((mod) => mod.SpeedInsights),
  { ssr: false }
);

function filterTelemetryEvent<T extends { url: string }>(event: T): T | null {
  if (isAnalyticsOptedOut() || !URL.canParse(event.url, window.location.origin)) return null;

  const url = new URL(event.url, window.location.origin);
  return { ...event, url: `${url.origin}${url.pathname}` };
}

/**
 * Lightweight, strictly opt-in Vercel Web Analytics & Speed Insights loader (Phase 10.1 Sections 24–29).
 *
 * - Loads the tracking packages only in a Vercel Production deployment
 *   with the corresponding tracking flag enabled.
 * - Respects browser Do Not Track, Global Privacy Control, and the `/privacy` opt-out toggle.
 * - Applies the privacy preference to each event, including after the visitor changes it.
 */
export function PortfolioAnalytics({
  analyticsEnabled,
  speedInsightsEnabled,
}: Pick<PortfolioAnalyticsConfig, "analyticsEnabled" | "speedInsightsEnabled">) {
  const [optedOut, setOptedOut] = useState(true);

  useEffect(() => {
    const syncPreference = () => {
      setOptedOut(isAnalyticsOptedOut());
    };
    syncPreference();
    window.addEventListener("portfolio:analytics-preference-changed", syncPreference);
    window.addEventListener("storage", syncPreference);
    return () => {
      window.removeEventListener("portfolio:analytics-preference-changed", syncPreference);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);

  if (optedOut) {
    return null;
  }

  if (!analyticsEnabled && !speedInsightsEnabled) {
    return null;
  }

  return (
    <>
      {analyticsEnabled ? <Analytics beforeSend={filterTelemetryEvent} /> : null}
      {speedInsightsEnabled ? <SpeedInsights beforeSend={filterTelemetryEvent} /> : null}
    </>
  );
}
