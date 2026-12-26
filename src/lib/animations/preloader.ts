"use client";

import { preloaderConfig } from "@/config/preloader";
import type {
  PreloaderCurveConfig,
  PreloaderPlaybackMode,
  PreloaderRuntimeSnapshot,
  PreloaderState,
} from "@/types/preloader";

const STORAGE_SEEN_VALUE = "seen";

let inMemoryPlayed = false;

let runtimeSnapshot: PreloaderRuntimeSnapshot = {
  state: "idle",
  mode: "full",
  isActive: false,
  isComplete: false,
  hasPlayedInSession: false,
  sessionStorageAvailable: true,
  playCount: 0,
  lastDurationMs: null,
  lastError: null,
};

type SnapshotListener = () => void;
type CompleteCallback = () => void;

const snapshotListeners = new Set<SnapshotListener>();
const completeSubscribers = new Set<CompleteCallback>();

function notifySnapshotListeners(): void {
  snapshotListeners.forEach((listener) => listener());
}

function flushCompleteSubscribers(): void {
  const callbacks = Array.from(completeSubscribers);
  completeSubscribers.clear();
  callbacks.forEach((cb) => {
    try {
      cb();
    } catch {
      // Never let a downstream consumer error stall preloader handoff
    }
  });
}

export function getPreloaderRuntimeSnapshot(): PreloaderRuntimeSnapshot {
  return runtimeSnapshot;
}

export function subscribePreloaderRuntimeSnapshot(listener: SnapshotListener): () => void {
  snapshotListeners.add(listener);
  return () => {
    snapshotListeners.delete(listener);
  };
}

export function updatePreloaderRuntimeSnapshot(
  patch: Partial<PreloaderRuntimeSnapshot>
): PreloaderRuntimeSnapshot {
  const nextState: PreloaderState = patch.state ?? runtimeSnapshot.state;
  const isActive =
    nextState === "initializing" || nextState === "greetings" || nextState === "exiting";
  const isComplete = nextState === "completed" || nextState === "skipped" || nextState === "failed";

  runtimeSnapshot = {
    ...runtimeSnapshot,
    ...patch,
    state: nextState,
    isActive,
    isComplete,
  };

  notifySnapshotListeners();

  if (isComplete) {
    flushCompleteSubscribers();
  }

  return runtimeSnapshot;
}

/**
 * Registers a one-shot callback invoked when the preloader completes, skips, or fails.
 * If the preloader is already complete, executes asynchronously on the next microtask
 * so callers always receive consistent ordering without sync re-entrancy issues.
 */
export function registerPreloaderCompleteCallback(callback: CompleteCallback): () => void {
  if (runtimeSnapshot.isComplete) {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        callback();
      }
    });
    return () => {
      cancelled = true;
    };
  }

  completeSubscribers.add(callback);
  return () => {
    completeSubscribers.delete(callback);
  };
}

/**
 * Checks whether browser sessionStorage is readable and writable.
 * Gracefully handles Privacy/Incognito SecurityErrors and blocked storage.
 */
export function isSessionStorageAvailable(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const probeKey = `${preloaderConfig.storageKey}:probe`;
    window.sessionStorage.setItem(probeKey, "1");
    window.sessionStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function hasPreloaderPlayedInSession(): boolean {
  if (inMemoryPlayed) {
    return true;
  }

  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.sessionStorage.getItem(preloaderConfig.storageKey) === STORAGE_SEEN_VALUE;
  } catch {
    return inMemoryPlayed;
  }
}

export function markPreloaderPlayedInSession(): void {
  inMemoryPlayed = true;

  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(preloaderConfig.storageKey, STORAGE_SEEN_VALUE);
  } catch {
    // Blocked storage degrades cleanly to in-memory SPA session tracking
  }
}

export function clearPreloaderSessionPlayback(): void {
  inMemoryPlayed = false;

  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(preloaderConfig.storageKey);
  } catch {
    // Ignore when storage is blocked
  }
}

export type CurvedOverlayEdge = "bottom" | "top";

/**
 * Generates a normalized SVG path with a consistent `M L L Q Z` command topology
 * so GSAP or numeric-proxy updates deform smoothly without structural mismatches.
 *
 * Coordinate space: `0..viewBoxWidth` horizontally, `0..(bodyHeight + extraHeight)` vertically.
 * When `edge === "bottom"`:
 *   - `depth = 0` produces a crisp straight lower edge at `y = bodyHeight`.
 *   - `depth > 0` bows the lower edge smoothly downward via quadratic Bezier control point
 *     `(viewBoxWidth / 2, bodyHeight + depth)`, reaching midpoint `bodyHeight + depth / 2`.
 * When `edge === "top"` (for future Prompt 08 upward-entering page transition curtains):
 *   - `depth = 0` produces a crisp straight upper edge at `y = extraHeight`.
 *   - `depth > 0` arches the upper edge upward toward `y = extraHeight - depth`.
 */
export function buildCurvedOverlayPath(
  depth: number,
  edge: CurvedOverlayEdge = "bottom",
  curve: Pick<
    PreloaderCurveConfig,
    "viewBoxWidth" | "bodyHeight" | "extraHeight"
  > = preloaderConfig.curve
): string {
  const { viewBoxWidth: w, bodyHeight: h, extraHeight: extra } = curve;
  const clampedDepth = Math.max(0, Math.min(extra, depth));
  const midX = w / 2;

  if (edge === "top") {
    const topY = extra;
    const bottomY = extra + h;
    const controlY = Number((topY - clampedDepth).toFixed(3));
    return `M 0 ${topY} Q ${midX} ${controlY} ${w} ${topY} L ${w} ${bottomY} L 0 ${bottomY} Z`;
  }

  const controlY = Number((h + clampedDepth).toFixed(3));
  return `M 0 0 L ${w} 0 L ${w} ${h} Q ${midX} ${controlY} 0 ${h} Z`;
}

export function isTerminalPreloaderState(state: PreloaderState): boolean {
  return state === "completed" || state === "skipped" || state === "failed";
}

export function formatPreloaderModeLabel(mode: PreloaderPlaybackMode): string {
  switch (mode) {
    case "greetings-only":
      return "Greeting Sequence";
    case "curve-exit-only":
      return "Curved Exit Only";
    case "reduced-motion-preview":
      return "Reduced-Motion Preview";
    default:
      return "Full Sequence";
  }
}
