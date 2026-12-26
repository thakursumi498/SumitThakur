"use client";

import type Lenis from "lenis";
import {
  getUserMotionPreference,
  resolveEffectiveReducedMotion,
} from "@/lib/interactions/motion-preference";
import { MOTION_TOKENS } from "./config";
import { refreshScrollTrigger } from "./gsap";
import { pruneDisconnectedScrollTriggers } from "./lifecycle";
import type {
  MotionProfile,
  ProgrammaticScrollOptions,
  RouteScrollResolveOptions,
  ScrollAnchorOptions,
  ScrollDirection,
  ScrollLockOptions,
  ScrollSnapshot,
} from "./types";

type SnapshotListener = (snapshot: ScrollSnapshot) => void;
type LockListener = () => void;

const MAX_SAVED_ROUTES = 60;
const ROUTE_TRANSITION_LOCK_TOKEN = "page-transition";

let activeLenis: Lenis | null = null;
let lenisMountCount = 0;
let manuallyPaused = false;

interface LockEntry {
  persistAcrossRouteChange: boolean;
}

const activeLockMap = new Map<string, LockEntry>();
const snapshotListeners = new Set<SnapshotListener>();
const lockListeners = new Set<LockListener>();
const savedRoutePositions = new Map<string, number>();
const destinationScrollListeners = new Set<(routeKey: string) => void>();
let requestedRestoration: { routeKey: string; scrollY: number } | undefined;

let savedOverflow = "";
let savedPaddingRight = "";
let nativeLockApplied = false;
let lockedScrollY = 0;
let smoothedVelocity = 0;
let activeProgrammaticId = 0;
let activeInterruptCallback: (() => void) | null = null;
let cachedLocksSnapshot: readonly string[] = [];

let currentSnapshot: ScrollSnapshot = {
  scrollY: 0,
  targetScroll: 0,
  limit: 0,
  progress: 0,
  velocity: 0,
  smoothedVelocity: 0,
  normalizedVelocity: 0,
  direction: "idle",
  isScrolling: false,
  isSmooth: false,
  isLocked: false,
  motionProfile: "full",
};

function notifySnapshotListeners(): void {
  snapshotListeners.forEach((listener) => listener(currentSnapshot));
}

function notifyLockListeners(): void {
  cachedLocksSnapshot = Array.from(activeLockMap.keys());
  lockListeners.forEach((listener) => listener());
}

function isReducedMotionActive(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return resolveEffectiveReducedMotion(
    window.matchMedia(MOTION_TOKENS.mediaQueries.reducedMotion).matches,
    getUserMotionPreference()
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function applyScrollLockDomState(shouldLock: boolean): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }

  if (shouldLock) {
    lockedScrollY = activeLenis ? activeLenis.scroll : window.scrollY;
    activeLenis?.stop();

    if (!nativeLockApplied) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      savedOverflow = document.documentElement.style.overflow;
      savedPaddingRight = document.body.style.paddingRight;
      document.documentElement.style.overflow = "hidden";
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
      nativeLockApplied = true;
    }
    return;
  }

  if (nativeLockApplied) {
    document.documentElement.style.overflow = savedOverflow;
    document.body.style.paddingRight = savedPaddingRight;
    nativeLockApplied = false;
  }

  if (!manuallyPaused) {
    activeLenis?.start();
  }
}

/**
 * Registers the single authoritative global Lenis instance.
 * Called exclusively by SmoothScrollProvider.
 */
export function registerGlobalLenis(instance: Lenis | null): void {
  if (instance) {
    activeLenis = instance;
    lenisMountCount = 1;
    if (activeLockMap.size > 0 || manuallyPaused) {
      activeLenis.stop();
    }
  } else {
    activeLenis = null;
    lenisMountCount = 0;
  }

  currentSnapshot = {
    ...currentSnapshot,
    isSmooth: Boolean(activeLenis),
  };
  notifySnapshotListeners();
}

export function getGlobalLenis(): Lenis | null {
  return activeLenis;
}

export function getActiveLenisCount(): number {
  return lenisMountCount;
}

/**
 * Computes smoothed and normalized [-1, 1] scroll velocity without allocating
 * or triggering React re-renders. Automatically zeroes under reduced motion.
 */
export function computeVelocityMetrics(rawVelocity: number, reducedMotion: boolean) {
  if (reducedMotion) {
    smoothedVelocity = 0;
    return { smoothedVelocity: 0, normalizedVelocity: 0 };
  }

  const clampedRaw = clamp(
    rawVelocity,
    -MOTION_TOKENS.lenis.velocityClampPx * 2,
    MOTION_TOKENS.lenis.velocityClampPx * 2
  );

  smoothedVelocity =
    smoothedVelocity + (clampedRaw - smoothedVelocity) * MOTION_TOKENS.lenis.velocitySmoothing;

  if (Math.abs(smoothedVelocity) < 0.02 && Math.abs(rawVelocity) < 0.02) {
    smoothedVelocity = 0;
  }

  const normalizedVelocity = clamp(smoothedVelocity / MOTION_TOKENS.lenis.velocityClampPx, -1, 1);

  return { smoothedVelocity, normalizedVelocity };
}

export function resetVelocityMetrics(): void {
  smoothedVelocity = 0;
}

export function updateScrollSnapshot(next: Partial<ScrollSnapshot>): void {
  currentSnapshot = {
    ...currentSnapshot,
    ...next,
    isLocked: activeLockMap.size > 0,
  };
  notifySnapshotListeners();
}

export function getScrollSnapshot(): ScrollSnapshot {
  return currentSnapshot;
}

export function getScrollPosition(): number {
  if (activeLenis) {
    return activeLenis.scroll;
  }
  if (typeof window !== "undefined") {
    return window.scrollY;
  }
  return currentSnapshot.scrollY;
}

export function getScrollProgress(): number {
  if (activeLenis) {
    return clamp(activeLenis.progress, 0, 1);
  }
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return limit > 0 ? clamp(window.scrollY / limit, 0, 1) : 0;
  }
  return currentSnapshot.progress;
}

export function subscribeScrollSnapshot(listener: SnapshotListener): () => void {
  snapshotListeners.add(listener);
  return () => {
    snapshotListeners.delete(listener);
  };
}

/**
 * Targeted external subscription that invokes `listener` ONLY when the selected
 * scalar slice changes (e.g. `s => s.isScrolling` or `s => s.isLocked`).
 */
export function subscribeScrollSelector<T>(
  selector: (snapshot: ScrollSnapshot) => T,
  listener: (next: T, prev: T) => void
): () => void {
  let prev = selector(currentSnapshot);
  return subscribeScrollSnapshot((snapshot) => {
    const next = selector(snapshot);
    if (!Object.is(next, prev)) {
      const previous = prev;
      prev = next;
      listener(next, previous);
    }
  });
}

/**
 * Cancels any in-flight programmatic scroll request and fires its `onInterrupt`
 * callback cleanly so stale programmatic scrolls never fight user input or newer calls.
 */
export function cancelActiveProgrammaticScroll(): void {
  activeProgrammaticId += 1;
  if (activeInterruptCallback) {
    const interrupt = activeInterruptCallback;
    activeInterruptCallback = null;
    try {
      interrupt();
    } catch {
      // Never allow consumer interrupt handlers to break scrolling
    }
  }
}

export function getResponsiveHeaderOffset(): number {
  if (typeof document === "undefined") {
    return MOTION_TOKENS.lenis.defaultHeaderOffsetPx;
  }

  const header = document.querySelector<HTMLElement>("header");
  if (header) {
    const style = window.getComputedStyle(header);
    if (style.position === "fixed" || style.position === "sticky") {
      return Math.ceil(header.getBoundingClientRect().height) + 16;
    }
  }

  return 24;
}

function focusAnchorDestination(element: HTMLElement): void {
  const existingTabIndex = element.getAttribute("tabindex");
  const isNaturallyFocusable =
    element.tabIndex >= 0 || /^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(element.tagName);

  if (!isNaturallyFocusable && existingTabIndex === null) {
    element.setAttribute("tabindex", "-1");
    const cleanup = () => {
      element.removeAttribute("tabindex");
      element.removeEventListener("blur", cleanup);
    };
    element.addEventListener("blur", cleanup, { once: true });
  }

  element.focus({ preventScroll: true });
}

export function scrollToPosition(y: number, options?: ProgrammaticScrollOptions): void {
  if (typeof window === "undefined") {
    return;
  }

  cancelActiveProgrammaticScroll();
  const requestId = activeProgrammaticId;
  activeInterruptCallback = options?.onInterrupt ?? null;

  const limit = Math.max(
    0,
    activeLenis ? activeLenis.limit : document.documentElement.scrollHeight - window.innerHeight
  );
  const targetY = clamp(y + (options?.offset ?? 0), 0, Math.max(limit, y + (options?.offset ?? 0)));
  const immediate = Boolean(options?.immediate || isReducedMotionActive());

  if (activeLenis && !immediate) {
    activeLenis.scrollTo(targetY, {
      immediate: false,
      lock: options?.lock ?? false,
      force: options?.force ?? false,
      duration: options?.duration ?? MOTION_TOKENS.lenis.programmaticDuration,
      easing: options?.easing ?? MOTION_TOKENS.lenis.programmaticEasing,
      onStart: () => {
        if (requestId === activeProgrammaticId) {
          options?.onStart?.();
        }
      },
      onComplete: () => {
        if (requestId === activeProgrammaticId) {
          activeInterruptCallback = null;
          options?.onComplete?.();
        }
      },
    });
    return;
  }

  if (activeLenis) {
    options?.onStart?.();
    activeLenis.resize();
    activeLenis.scrollTo(targetY, { immediate: true, force: options?.force ?? false });
    activeInterruptCallback = null;
    options?.onComplete?.();
    return;
  }

  options?.onStart?.();
  window.scrollTo({
    top: targetY,
    behavior: immediate ? "auto" : "smooth",
  });
  activeInterruptCallback = null;
  options?.onComplete?.();
}

export function scrollToTop(options?: ProgrammaticScrollOptions): void {
  scrollToPosition(0, options);
}

export function scrollToBottom(options?: ProgrammaticScrollOptions): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const maxScroll = activeLenis
    ? activeLenis.limit
    : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  scrollToPosition(maxScroll, options);
}

export function scrollToElement(
  target: string | HTMLElement | null,
  options?: ProgrammaticScrollOptions
): void {
  if (typeof window === "undefined" || !target) {
    return;
  }

  const element =
    typeof target === "string"
      ? target.startsWith("#")
        ? (document.getElementById(target.slice(1)) ?? document.querySelector<HTMLElement>(target))
        : document.querySelector<HTMLElement>(target)
      : target;

  if (!element) {
    return;
  }

  cancelActiveProgrammaticScroll();
  const requestId = activeProgrammaticId;
  activeInterruptCallback = options?.onInterrupt ?? null;

  const immediate = Boolean(options?.immediate || isReducedMotionActive());
  const offset = options?.offset ?? 0;

  if (activeLenis && !immediate) {
    activeLenis.scrollTo(element, {
      offset,
      immediate: false,
      lock: options?.lock ?? false,
      force: options?.force ?? false,
      duration: options?.duration ?? MOTION_TOKENS.lenis.programmaticDuration,
      easing: options?.easing ?? MOTION_TOKENS.lenis.programmaticEasing,
      onStart: () => {
        if (requestId === activeProgrammaticId) {
          options?.onStart?.();
        }
      },
      onComplete: () => {
        if (requestId === activeProgrammaticId) {
          activeInterruptCallback = null;
          options?.onComplete?.();
        }
      },
    });
    return;
  }

  const rect = element.getBoundingClientRect();
  const absoluteTop = rect.top + window.scrollY + offset;
  scrollToPosition(absoluteTop, { ...options, offset: 0, immediate });
}

/**
 * Accessible header-offset-aware anchor navigation utility.
 * Supports `#hash` fragments, delayed dynamic sections (retries up to 3 frames),
 * clean URL hash preservation, focus management, and reduced-motion instant jump.
 */
export function scrollToAnchor(hashOrId: string, options?: ScrollAnchorOptions): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const cleanId = decodeURIComponent(hashOrId.replace(/^#/, "").trim());
  if (!cleanId) {
    return false;
  }

  const resolveAndScroll = (attempt: number): boolean => {
    const element = document.getElementById(cleanId);

    if (!element) {
      if (attempt < 3) {
        window.requestAnimationFrame(() => {
          resolveAndScroll(attempt + 1);
        });
      }
      return false;
    }

    // Native fragments reveal details automatically. Do the same before Lenis measures.
    const disclosure = element.closest("details");
    if (disclosure && !disclosure.open && !element.closest("summary")) disclosure.open = true;
    const headerOffset = options?.headerOffset ?? getResponsiveHeaderOffset();
    const effectiveOffset = (options?.offset ?? 0) - headerOffset;

    if (options?.updateHash !== false) {
      const nextHash = `#${encodeURIComponent(cleanId)}`;
      if (window.location.hash !== nextHash && window.location.hash !== `#${cleanId}`) {
        window.history.pushState(null, "", `#${cleanId}`);
      }
    }

    const shouldFocus = options?.focusTarget !== false;
    const originalOnComplete = options?.onComplete;

    scrollToElement(element, {
      ...options,
      offset: effectiveOffset,
      onComplete: () => {
        if (shouldFocus) {
          focusAnchorDestination(element);
        }
        originalOnComplete?.();
      },
    });

    return true;
  };

  return resolveAndScroll(0);
}

/**
 * Reference-counted token-based scroll lock.
 * Overlapping UI overlays (e.g. preloader + navigation drawer + lightbox) each own
 * their own token so releasing one cannot prematurely unlock scrolling while another stays open.
 *
 * Pass `{ persistAcrossRouteChange: true }` for root-level orchestrators (preloader,
 * Prompt 08 page transitions) that intentionally span a route transition.
 */
export function lockScroll(token = "default", options?: ScrollLockOptions): void {
  const existing = activeLockMap.get(token);
  if (existing) {
    if (options?.persistAcrossRouteChange !== undefined) {
      existing.persistAcrossRouteChange = options.persistAcrossRouteChange;
    }
    return;
  }

  activeLockMap.set(token, {
    persistAcrossRouteChange: options?.persistAcrossRouteChange ?? false,
  });

  if (activeLockMap.size === 1) {
    applyScrollLockDomState(true);
  }

  currentSnapshot = {
    ...currentSnapshot,
    isLocked: true,
  };
  notifyLockListeners();
  notifySnapshotListeners();
}

export function unlockScroll(token = "default"): void {
  if (!activeLockMap.delete(token)) {
    return;
  }

  const isStillLocked = activeLockMap.size > 0;
  if (!isStillLocked) {
    applyScrollLockDomState(false);
  }

  currentSnapshot = {
    ...currentSnapshot,
    isLocked: isStillLocked,
  };
  notifyLockListeners();
  notifySnapshotListeners();
}

/**
 * Releases transient overlay locks (drawers, modals, lightboxes) on route transitions
 * while preserving persistent locks owned by the preloader or Prompt 08 page transitions.
 */
export function releaseTransientScrollLocks(): void {
  let removedAny = false;
  for (const [token, meta] of activeLockMap.entries()) {
    if (!meta.persistAcrossRouteChange) {
      activeLockMap.delete(token);
      removedAny = true;
    }
  }

  if (!removedAny) {
    return;
  }

  const isStillLocked = activeLockMap.size > 0;
  if (!isStillLocked) {
    applyScrollLockDomState(false);
  }

  currentSnapshot = {
    ...currentSnapshot,
    isLocked: isStillLocked,
  };
  notifyLockListeners();
  notifySnapshotListeners();
}

export function clearAllScrollLocks(): void {
  if (activeLockMap.size === 0) {
    return;
  }
  activeLockMap.clear();
  applyScrollLockDomState(false);
  currentSnapshot = {
    ...currentSnapshot,
    isLocked: false,
  };
  notifyLockListeners();
  notifySnapshotListeners();
}

export function getActiveScrollLocks(): readonly string[] {
  return cachedLocksSnapshot;
}

export function isScrollLocked(): boolean {
  return activeLockMap.size > 0;
}

export function getLockedScrollPosition(): number {
  return lockedScrollY;
}

export function subscribeScrollLock(listener: LockListener): () => void {
  lockListeners.add(listener);
  return () => {
    lockListeners.delete(listener);
  };
}

export function pauseSmoothScroll(): void {
  manuallyPaused = true;
  activeLenis?.stop();
}

export function resumeSmoothScroll(): void {
  manuallyPaused = false;
  if (activeLockMap.size === 0) {
    activeLenis?.start();
  }
}

export function resolveDirection(
  delta: number,
  threshold = MOTION_TOKENS.lenis.directionThresholdPx
): ScrollDirection {
  if (delta > threshold) return "down";
  if (delta < -threshold) return "up";
  return "idle";
}

/* ==========================================================================
   Intelligent App Router Scroll Restoration & Prompt 08 Transition Lifecycle
   ========================================================================== */

export function saveRouteScrollPosition(routeKey: string, scrollY?: number): void {
  if (!routeKey) return;
  const y = Math.max(0, Math.round(scrollY ?? getScrollPosition()));

  if (savedRoutePositions.has(routeKey)) {
    savedRoutePositions.delete(routeKey);
  }
  savedRoutePositions.set(routeKey, y);

  // Enforce bounded memory size
  if (savedRoutePositions.size > MAX_SAVED_ROUTES) {
    const oldestKey = savedRoutePositions.keys().next().value;
    if (oldestKey) {
      savedRoutePositions.delete(oldestKey);
    }
  }
}

export function getSavedRouteScrollPosition(routeKey: string): number | undefined {
  return savedRoutePositions.get(routeKey);
}

/**
 * Prompt 08 Route Transition Integration — Steps 1–2:
 * Captures current route scroll position, halts in-flight Lenis momentum,
 * and acquires a persistent `"page-transition"` scroll lock spanning the route change.
 */
export function beginRouteTransitionScroll(
  currentRouteKey: string,
  restore?: { routeKey: string; scrollY: number }
): number {
  requestedRestoration = restore;
  const capturedY = getScrollPosition();
  saveRouteScrollPosition(currentRouteKey, capturedY);
  cancelActiveProgrammaticScroll();
  activeLenis?.reset();
  lockScroll(ROUTE_TRANSITION_LOCK_TOKEN, { persistAcrossRouteChange: true });
  return capturedY;
}

/**
 * Prompt 08 & SmoothScrollProvider Integration — Steps 5–7:
 * Resolves destination scroll position (Back/Forward restoration vs `#hash` anchor
 * vs forward-to-top), recalculates Lenis dimensions, prunes disconnected ScrollTriggers,
 * and triggers a coalesced ScrollTrigger refresh.
 */
export function resolveDestinationScroll(
  destinationRouteKey: string,
  options: RouteScrollResolveOptions = {}
): void {
  if (typeof window === "undefined") {
    return;
  }

  cancelActiveProgrammaticScroll();
  resetVelocityMetrics();
  activeLenis?.reset();
  activeLenis?.resize();
  pruneDisconnectedScrollTriggers();

  const isPopState = Boolean(options.isPopState);
  const hash = options.hash ?? window.location.hash;
  const requestedY =
    requestedRestoration?.routeKey === destinationRouteKey
      ? requestedRestoration.scrollY
      : undefined;
  requestedRestoration = undefined;

  if (isPopState || requestedY !== undefined) {
    // Recompute pinned section spacers BEFORE applying saved history offset so routes containing
    // ScrollTrigger pins (e.g. Homepage HorizontalShowcase) restore to the exact vertical position.
    refreshScrollTrigger(true);
    const savedY = isPopState
      ? (options.savedY ?? getSavedRouteScrollPosition(destinationRouteKey))
      : requestedY;
    if (typeof savedY === "number") {
      if (Math.abs(window.scrollY - savedY) > 1) {
        window.scrollTo({ top: savedY, behavior: "auto" });
      }
      if (activeLenis) {
        activeLenis.resize();
        activeLenis.reset();
        activeLenis.scrollTo(savedY, { immediate: true, force: true });
      }
      if (Math.abs(window.scrollY - savedY) > 1) {
        window.scrollTo({ top: savedY, behavior: "auto" });
      }
    } else if (activeLenis) {
      activeLenis.scrollTo(window.scrollY, { immediate: true, force: true });
    }
  } else if (hash) {
    scrollToAnchor(hash, {
      immediate: options.immediate ?? true,
      force: true,
      updateHash: false,
      focusTarget: true,
    });
  } else {
    scrollToTop({ immediate: true, force: true });
    if (window.scrollY > 1) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    saveRouteScrollPosition(destinationRouteKey, 0);
  }

  refreshScrollTrigger();
  destinationScrollListeners.forEach((listener) => listener(destinationRouteKey));
}

export function subscribeDestinationScroll(listener: (routeKey: string) => void): () => void {
  destinationScrollListeners.add(listener);
  return () => {
    destinationScrollListeners.delete(listener);
  };
}

/**
 * Prompt 08 Route Transition Integration — Step 9:
 * Releases the persistent `"page-transition"` scroll lock and refreshes ScrollTrigger
 * once the destination page reveal completes.
 */
export function completeRouteTransitionScroll(): void {
  requestedRestoration = undefined;
  unlockScroll(ROUTE_TRANSITION_LOCK_TOKEN);
  activeLenis?.resize();
  refreshScrollTrigger();
}

export function syncScrollMotionProfile(motionProfile: MotionProfile): void {
  if (currentSnapshot.motionProfile === motionProfile) {
    return;
  }
  if (motionProfile === "reduced") {
    resetVelocityMetrics();
  }
  updateScrollSnapshot({
    motionProfile,
    ...(motionProfile === "reduced"
      ? { velocity: 0, smoothedVelocity: 0, normalizedVelocity: 0 }
      : {}),
  });
}
