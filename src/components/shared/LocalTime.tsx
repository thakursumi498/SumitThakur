"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";
import { formatLocalTime } from "@/lib/contact/contactConfig";
import { cn } from "@/lib/utils";

/**
 * Shared singleton minute-aligned clock store (Phase 7.5 Section 12).
 *
 * Ensures multiple mounted `<LocalTime />` components (e.g., `/contact` Details panel
 * and `GlobalFooter`) share ONE single minute-aligned timer rather than creating
 * duplicate intervals, and cleans up automatically when the last listener unmounts.
 */
type ClockListener = () => void;

const clockListeners = new Set<ClockListener>();
let currentEpochMinute = 0;
let alignTimeoutId: number | null = null;
let minuteIntervalId: number | null = null;

function notifyClockListeners() {
  const nextMinute = Math.floor(Date.now() / 60_000);
  if (nextMinute !== currentEpochMinute) {
    currentEpochMinute = nextMinute;
    for (const listener of clockListeners) {
      listener();
    }
  }
}

function startSharedClock() {
  if (typeof window === "undefined") return;
  currentEpochMinute = Math.floor(Date.now() / 60_000);

  const now = new Date();
  const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;

  alignTimeoutId = window.setTimeout(
    () => {
      alignTimeoutId = null;
      notifyClockListeners();
      minuteIntervalId = window.setInterval(notifyClockListeners, 60_000);
    },
    Math.max(250, msUntilNextMinute)
  );
}

function stopSharedClock() {
  if (typeof window === "undefined") return;
  if (alignTimeoutId !== null) {
    window.clearTimeout(alignTimeoutId);
    alignTimeoutId = null;
  }
  if (minuteIntervalId !== null) {
    window.clearInterval(minuteIntervalId);
    minuteIntervalId = null;
  }
}

function subscribeMinuteClock(listener: ClockListener): () => void {
  const wasEmpty = clockListeners.size === 0;
  clockListeners.add(listener);
  if (wasEmpty) {
    startSharedClock();
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0) {
      stopSharedClock();
    }
  };
}

function getClientEpochMinute(): number {
  if (currentEpochMinute === 0 && typeof window !== "undefined") {
    currentEpochMinute = Math.floor(Date.now() / 60_000);
  }
  return currentEpochMinute;
}

function getServerEpochMinute(): number {
  return 0;
}

export interface LocalTimeProps {
  /** IANA timezone string (defaults to verified `siteConfig.location.timezone` -> `Asia/Kolkata`) */
  timeZone?: string;
  /** Optional small editorial uppercase label (e.g. "Local Time") */
  label?: string;
  /** Show or hide the label prefix */
  showLabel?: boolean;
  className?: string;
  labelClassName?: string;
  timeClassName?: string;
}

/**
 * Reusable hydration-safe Live Local Time indicator (Phase 7.1 + Phase 7.5 Section 12).
 *
 * - Displays the portfolio owner's configured timezone (`Asia/Kolkata` -> e.g. `08:45 PM IST`),
 *   never confused with the visitor's local browser timezone.
 * - Uses `useSyncExternalStore` backed by a single app-wide minute-aligned timer (zero
 *   hydration mismatches, zero duplicate intervals across components, automatic cleanup).
 */
export function LocalTime({
  timeZone = siteConfig.location.timezone,
  label = "Local Time",
  showLabel = true,
  className,
  labelClassName,
  timeClassName,
}: LocalTimeProps) {
  const epochMinute = useSyncExternalStore(
    subscribeMinuteClock,
    getClientEpochMinute,
    getServerEpochMinute
  );

  const isClientReady = epochMinute > 0;
  const display = isClientReady ? formatLocalTime(new Date(epochMinute * 60_000), timeZone) : null;
  const isoString = isClientReady ? new Date(epochMinute * 60_000).toISOString() : undefined;

  return (
    <div data-local-time="" className={cn("inline-flex flex-col gap-1", className)}>
      {showLabel ? (
        <span className={cn("ct-meta-label", labelClassName)} aria-hidden="true">
          {label}
        </span>
      ) : null}
      <time
        dateTime={isoString}
        aria-label={display ? `${label} in ${timeZone}: ${display.formatted}` : `${label} loading`}
        suppressHydrationWarning
        className={cn("tabular-nums", timeClassName)}
      >
        {display ? display.formatted : "--:-- IST"}
      </time>
    </div>
  );
}
