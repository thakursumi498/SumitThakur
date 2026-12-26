"use client";

import { ensureGsapRegistered, refreshScrollTrigger, ScrollTrigger } from "./gsap";

/**
 * Waits for web fonts to finish loading before executing text measurements
 * or SplitText splitting so line breaks calculate accurately without CLS.
 */
export async function waitForFontsReady(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return;
  }

  try {
    await document.fonts.ready;
  } catch {
    // Non-blocking fallback if fonts API rejects
  }
}

/**
 * Sets up debounced resize + font-load ScrollTrigger refreshes.
 * Returns a clean teardown callback that removes all listeners and timers.
 */
export function bindGlobalAnimationLifecycle(debounceMs = 180): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  ensureGsapRegistered();

  let resizeTimer: number | null = null;
  let fontRefreshTimer: number | null = null;
  let fontIdleHandle: number | null = null;
  let lastWidth = window.innerWidth;
  let cancelled = false;

  const scheduleDebouncedRefresh = () => {
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
    }

    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      refreshScrollTrigger();
    }, debounceMs);
  };

  const handleResize = () => {
    // Ignore mobile URL-bar vertical-only height changes; refresh on width/breakpoint shifts
    if (window.innerWidth === lastWidth) {
      return;
    }
    lastWidth = window.innerWidth;
    scheduleDebouncedRefresh();
  };

  const handleOrientationChange = () => {
    lastWidth = window.innerWidth;
    scheduleDebouncedRefresh();
  };

  const handleLayoutSettled = () => {
    scheduleDebouncedRefresh();
  };

  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("orientationchange", handleOrientationChange, { passive: true });
  window.addEventListener("portfolio:layout-settled", handleLayoutSettled);

  void waitForFontsReady().then(() => {
    if (cancelled) return;
    const runRefresh = () => {
      fontRefreshTimer = null;
      fontIdleHandle = null;
      if (!cancelled) {
        refreshScrollTrigger();
      }
    };
    const idleApi = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof idleApi.requestIdleCallback === "function") {
      fontIdleHandle = idleApi.requestIdleCallback(runRefresh, { timeout: 600 });
    } else {
      fontRefreshTimer = window.setTimeout(runRefresh, 180);
    }
  });

  return () => {
    cancelled = true;
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("orientationchange", handleOrientationChange);
    window.removeEventListener("portfolio:layout-settled", handleLayoutSettled);
    if (resizeTimer !== null) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    if (fontRefreshTimer !== null) {
      window.clearTimeout(fontRefreshTimer);
      fontRefreshTimer = null;
    }
    if (fontIdleHandle !== null) {
      const idleApi = window as Window & { cancelIdleCallback?: (id: number) => void };
      idleApi.cancelIdleCallback?.(fontIdleHandle);
      fontIdleHandle = null;
    }
  };
}

/**
 * Kills any ScrollTrigger whose trigger element is no longer connected to the DOM.
 * Protects against stale triggers across Next.js App Router transitions.
 */
export function pruneDisconnectedScrollTriggers(): number {
  if (typeof window === "undefined") {
    return 0;
  }

  ensureGsapRegistered();
  let pruned = 0;

  for (const trigger of ScrollTrigger.getAll()) {
    const el = trigger.trigger;
    if (el && !el.isConnected) {
      trigger.kill();
      pruned += 1;
    }
  }

  return pruned;
}
