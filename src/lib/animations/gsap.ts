"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let isGsapRegistered = false;
let pendingRefreshRaf: number | null = null;
let trackedTickerCount = 0;

/**
 * Registers core GSAP plugins once per client runtime.
 * SSR-safe, React Strict Mode safe, and idempotent across all client islands.
 */
export function ensureGsapRegistered(): void {
  if (typeof window === "undefined" || isGsapRegistered) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
  });

  isGsapRegistered = true;
}

/**
 * Coalesces rapid ScrollTrigger.refresh() requests onto a single animation frame
 * so font loads, route switches, and media measurements never thrash layout.
 */
export function refreshScrollTrigger(immediate = false): void {
  if (typeof window === "undefined") {
    return;
  }

  ensureGsapRegistered();

  if (immediate) {
    if (pendingRefreshRaf !== null) {
      window.cancelAnimationFrame(pendingRefreshRaf);
      pendingRefreshRaf = null;
    }
    ScrollTrigger.refresh();
    return;
  }

  if (pendingRefreshRaf !== null) {
    return;
  }

  pendingRefreshRaf = window.requestAnimationFrame(() => {
    pendingRefreshRaf = null;
    ScrollTrigger.refresh();
  });
}

export function addTrackedTickerCallback(fn: gsap.TickerCallback): () => void {
  ensureGsapRegistered();
  gsap.ticker.add(fn);
  trackedTickerCount += 1;

  let removed = false;
  return () => {
    if (removed) return;
    removed = true;
    gsap.ticker.remove(fn);
    trackedTickerCount = Math.max(0, trackedTickerCount - 1);
  };
}

export function getGsapDiagnosticsSnapshot() {
  if (typeof window === "undefined") {
    return {
      gsapVersion: gsap.version,
      isGsapRegistered: false,
      scrollTriggerCount: 0,
      tickerListenersCount: 0,
    };
  }

  return {
    gsapVersion: gsap.version,
    isGsapRegistered,
    scrollTriggerCount: isGsapRegistered ? ScrollTrigger.getAll().length : 0,
    tickerListenersCount: trackedTickerCount,
  };
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
