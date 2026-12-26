"use client";

import { useSyncExternalStore } from "react";
import { isAnalyticsOptedOut, setAnalyticsOptOut } from "@/lib/analytics/client";

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("portfolio:analytics-preference-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("portfolio:analytics-preference-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

/**
 * Accessible browser-local privacy preference control on `/privacy` (Phase 10.1 Sections 36 & 44).
 *
 * - Clearly distinguishes global inactive analytics from active opt-out state.
 * - Uses native `<button type="button" aria-pressed>` with polite live status confirmation.
 * - Never preselects unnecessary tracking or uses deceptive button hierarchy.
 */
export function AnalyticsPreferenceControl({
  anyTelemetryEnabled,
}: {
  anyTelemetryEnabled: boolean;
}) {
  const isOptedOut = useSyncExternalStore(
    subscribe,
    () => isAnalyticsOptedOut(),
    () => false
  );

  return (
    <div className="priv-pref-card" data-privacy-preference="">
      <div className="priv-pref-copy">
        <p className="priv-pref-eyebrow">Browser Preference</p>
        <p className="priv-pref-title">Optional Analytics & Performance Telemetry</p>
        <p className="priv-pref-desc">
          {anyTelemetryEnabled
            ? "Privacy-first aggregate analytics is enabled on this deployment. You can opt out in this browser at any time; Do Not Track and Global Privacy Control signals are honored automatically."
            : "Optional analytics and performance telemetry are currently disabled on this deployment. You may still save a browser-level opt-out preference below."}
        </p>
      </div>

      <div className="priv-pref-actions">
        <button
          type="button"
          aria-pressed={isOptedOut}
          onClick={() => setAnalyticsOptOut(!isOptedOut)}
          className="priv-pref-btn"
        >
          {isOptedOut ? "Analytics opted out in this browser" : "Opt out of optional analytics"}
        </button>
        <p role="status" aria-live="polite" className="priv-pref-status">
          {isOptedOut
            ? "Status: Opted out (stored locally as st-analytics-opt-out)."
            : anyTelemetryEnabled
              ? "Status: Aggregate analytics permitted (unless browser DNT/GPC is active)."
              : "Status: No analytics scripts are currently loaded."}
        </p>
      </div>
    </div>
  );
}
