"use client";

import { track } from "@vercel/analytics";
import { analyticsConfig } from "@/config/analytics";
import {
  sanitizeAnalyticsEvent,
  type AnalyticsEventPayloadMap,
  type PortfolioAnalyticsEventName,
} from "./events";

const recordedDedupeKeys = new Set<string>();

/**
 * Checks whether the visitor has opted out of optional analytics via `/privacy` preference
 * or browser Do Not Track / Global Privacy Control signals.
 */
export function isAnalyticsOptedOut(): boolean {
  if (typeof window === "undefined") return true;

  try {
    if (window.localStorage.getItem(analyticsConfig.optOutStorageKey) === "1") {
      return true;
    }
  } catch {
    return true;
  }

  const nav = window.navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl === true) {
    return true;
  }

  return false;
}

/**
 * Persists the visitor's optional analytics opt-out preference cleanly in `localStorage`.
 */
export function setAnalyticsOptOut(optOut: boolean): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (optOut) {
      window.localStorage.setItem(analyticsConfig.optOutStorageKey, "1");
    } else {
      window.localStorage.removeItem(analyticsConfig.optOutStorageKey);
    }
    window.dispatchEvent(new CustomEvent("portfolio:analytics-preference-changed"));
    return true;
  } catch {
    return false;
  }
}

export interface TrackEventOptions {
  /** Optional session deduplication key (e.g. `contact:${submissionId}`) to prevent double-counting retries */
  readonly dedupeKey?: string;
}

/**
 * Dispatches a sanitized, privacy-safe analytics event strictly when:
 * 1. The server rendered opt-in analytics as enabled for this deployment, AND
 * 2. The visitor has not opted out or enabled Do Not Track / GPC, AND
 * 3. Any supplied `dedupeKey` has not already been recorded in this session.
 *
 * Fails silently without throwing or interfering with animations or navigation when disabled.
 */
export function trackPortfolioEvent<K extends PortfolioAnalyticsEventName>(
  name: K,
  properties: AnalyticsEventPayloadMap[K],
  options: TrackEventOptions = {}
): boolean {
  const sanitized = sanitizeAnalyticsEvent(name, properties as Record<string, unknown>);
  if (!sanitized) return false;

  if (options.dedupeKey && recordedDedupeKeys.has(options.dedupeKey)) return false;

  if (analyticsConfig.debugLoggingEnabled && typeof console !== "undefined") {
    console.info("[analytics:debug]", sanitized.name, sanitized.properties);
  }

  if (
    typeof document === "undefined" ||
    document.documentElement.dataset.analyticsEnabled !== "true" ||
    isAnalyticsOptedOut()
  ) {
    return false;
  }

  if (typeof window !== "undefined" && typeof window.va === "function") {
    try {
      track(sanitized.name, sanitized.properties);
      if (options.dedupeKey) recordedDedupeKeys.add(options.dedupeKey);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/** Test/reset helper clearing in-memory deduplication keys */
export function resetTrackedEventDedupeCache(): void {
  recordedDedupeKeys.clear();
}
