"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import {
  addTrackedTickerCallback,
  cancelActiveProgrammaticScroll,
  computeVelocityMetrics,
  ensureGsapRegistered,
  getActiveLenisCount,
  getActiveScrollLocks,
  getGsapDiagnosticsSnapshot,
  getSavedRouteScrollPosition,
  getScrollPosition,
  getScrollProgress,
  gsap,
  MOTION_TOKENS,
  pauseSmoothScroll,
  registerGlobalLenis,
  releaseTransientScrollLocks,
  resetVelocityMetrics,
  resolveDestinationScroll,
  resolveDirection,
  resumeSmoothScroll,
  saveRouteScrollPosition,
  ScrollTrigger,
  scrollToAnchor,
  scrollToBottom,
  scrollToElement,
  scrollToPosition,
  scrollToTop,
  syncScrollMotionProfile,
  updateScrollSnapshot,
  type AnimationDiagnostics,
  type ProgrammaticScrollOptions,
  type ScrollAnchorOptions,
} from "@/lib/animations";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";
import type { SmoothScrollController } from "@/types";

export interface ExtendedSmoothScrollController extends SmoothScrollController {
  scrollToTop: (options?: ProgrammaticScrollOptions) => void;
  scrollToBottom: (options?: ProgrammaticScrollOptions) => void;
  scrollToElement: (
    target: string | HTMLElement | null,
    options?: ProgrammaticScrollOptions
  ) => void;
  scrollToPosition: (y: number, options?: ProgrammaticScrollOptions) => void;
  scrollToAnchor: (hashOrId: string, options?: ScrollAnchorOptions) => boolean;
  getScrollPosition: () => number;
  getScrollProgress: () => number;
  pauseSmoothScroll: () => void;
  resumeSmoothScroll: () => void;
}

const SmoothScrollContext = createContext<ExtendedSmoothScrollController>({
  isEnabled: false,
  isReducedMotion: false,
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  scrollToTop: () => {},
  scrollToBottom: () => {},
  scrollToElement: () => {},
  scrollToPosition: () => {},
  scrollToAnchor: () => false,
  getScrollPosition: () => 0,
  getScrollProgress: () => 0,
  pauseSmoothScroll: () => {},
  resumeSmoothScroll: () => {},
});

declare global {
  interface Window {
    __ST_ANIM_DIAGNOSTICS__?: () => AnimationDiagnostics;
  }
}

export interface SmoothScrollProviderProps {
  children: ReactNode;
}

const NESTED_PREVENT_SELECTOR =
  "[data-lenis-prevent], [data-lenis-prevent-wheel], [data-lenis-prevent-touch], textarea, select, [contenteditable='true']";

function getCurrentRouteKey(pathname: string): string {
  if (typeof window === "undefined") {
    return pathname;
  }
  return `${pathname}${window.location.search}`;
}

/**
 * Authoritative single-instance Lenis + GSAP ScrollTrigger coordinator.
 *
 * Key architectural invariants:
 * - Persists strictly ONE Lenis instance across App Router navigations (0 under reduced motion).
 * - Driven exclusively by GSAP's ticker (`autoRaf: false`) — ONE unified RAF loop.
 * - Uses pure interpolation mode (`lerp: 0.095`, omitting `duration`) with `syncTouch: false`
 *   so native mobile touch scrolling, swipe gestures, pinch-to-zoom, and nested scroll regions
 *   remain natural and responsive.
 * - Handles same-page `#hash` anchor clicks with dynamic header offset & focus management.
 * - Tracks per-route scroll positions cleanly so browser Back/Forward restores accurately
 *   without breaking Next.js App Router or native browser refresh restoration.
 * - Releases transient locks on route change while preserving persistent preloader/transition locks.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const { isReducedMotion, motionProfile } = useDeviceCapabilities();

  const lenisRef = useRef<Lenis | null>(null);
  const isPopStateRef = useRef(false);
  const isRestoringRef = useRef(false);
  const activeRouteKeyRef = useRef(pathname);
  const previousPathnameRef = useRef(pathname);

  // Sync device motion profile into the external scroll store
  useEffect(() => {
    syncScrollMotionProfile(motionProfile);
  }, [motionProfile]);

  // Track browser Back/Forward navigation once for the lifetime of the root provider
  useEffect(() => {
    const handlePopState = () => {
      const changesRoute = window.location.pathname !== previousPathnameRef.current;
      isPopStateRef.current = changesRoute;
      isRestoringRef.current = changesRoute;
      // Release transient overlay locks (e.g. open navigation drawer) immediately on popstate
      // so `html { overflow: hidden }` never blocks native/Next.js history scroll restoration.
      releaseTransientScrollLocks();
    };

    const handleUserInputCancel = () => {
      cancelActiveProgrammaticScroll();
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("wheel", handleUserInputCancel, { passive: true });
    window.addEventListener("touchstart", handleUserInputCancel, { passive: true });

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("wheel", handleUserInputCancel);
      window.removeEventListener("touchstart", handleUserInputCancel);
    };
  }, []);

  // Accessible delegated handler for same-page `#anchor` links (ignores external & modified clicks)
  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref === "#") {
        return;
      }

      // Only handle same-page hash navigation (`#section` or `/current-path#section`)
      let hash = "";
      if (rawHref.startsWith("#")) {
        hash = rawHref;
      } else {
        try {
          const parsed = new URL(anchor.href, window.location.href);
          if (
            parsed.origin === window.location.origin &&
            parsed.pathname === window.location.pathname &&
            parsed.search === window.location.search &&
            parsed.hash
          ) {
            hash = parsed.hash;
          }
        } catch {
          return;
        }
      }

      if (!hash || hash.length <= 1) {
        return;
      }

      const destinationEl = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!destinationEl) {
        return;
      }

      event.preventDefault();
      scrollToAnchor(hash, {
        immediate: isReducedMotion,
        updateHash: true,
        focusTarget: true,
      });
    };

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
    };
  }, [isReducedMotion]);

  // Expose read-only diagnostics in non-production builds for lifecycle/memory verification
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      return;
    }

    window.__ST_ANIM_DIAGNOSTICS__ = (): AnimationDiagnostics => {
      const gsapDiag = getGsapDiagnosticsSnapshot();
      return {
        ...gsapDiag,
        lenisActiveCount: getActiveLenisCount(),
        activeScrollLocks: getActiveScrollLocks(),
      };
    };

    return () => {
      delete window.__ST_ANIM_DIAGNOSTICS__;
    };
  }, []);

  // Single persistent Lenis + GSAP ticker lifecycle (or passive native fallback under reduced motion)
  useEffect(() => {
    ensureGsapRegistered();

    let idleTimer: number | null = null;
    const scheduleIdleSettle = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      idleTimer = window.setTimeout(() => {
        idleTimer = null;
        resetVelocityMetrics();
        updateScrollSnapshot({
          velocity: 0,
          smoothedVelocity: 0,
          normalizedVelocity: 0,
          direction: "idle",
          isScrolling: false,
        });
      }, MOTION_TOKENS.lenis.idleResetMs);
    };

    if (isReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      registerGlobalLenis(null);
      resetVelocityMetrics();

      let lastY = window.scrollY;
      let lastTime = performance.now();

      const handleNativeScroll = () => {
        const now = performance.now();
        const scrollY = window.scrollY;
        const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const dt = Math.max(16, now - lastTime);
        const delta = scrollY - lastY;
        const rawVelocity = (delta / dt) * 16;

        const liveRouteKey = `${window.location.pathname}${window.location.search}`;
        if (!isRestoringRef.current && liveRouteKey === activeRouteKeyRef.current) {
          saveRouteScrollPosition(activeRouteKeyRef.current, scrollY);
        }

        updateScrollSnapshot({
          scrollY,
          targetScroll: scrollY,
          limit,
          progress: limit > 0 ? Math.min(1, Math.max(0, scrollY / limit)) : 0,
          velocity: 0,
          smoothedVelocity: 0,
          normalizedVelocity: 0,
          direction: resolveDirection(delta, MOTION_TOKENS.lenis.directionThresholdPx),
          isScrolling: Math.abs(rawVelocity) > 0.1,
          isSmooth: false,
        });

        lastY = scrollY;
        lastTime = now;
        scheduleIdleSettle();
      };

      handleNativeScroll();
      window.addEventListener("scroll", handleNativeScroll, { passive: true });

      return () => {
        window.removeEventListener("scroll", handleNativeScroll);
        if (idleTimer !== null) {
          window.clearTimeout(idleTimer);
        }
      };
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: MOTION_TOKENS.lenis.lerp,
      smoothWheel: MOTION_TOKENS.lenis.smoothWheel,
      syncTouch: MOTION_TOKENS.lenis.syncTouch,
      wheelMultiplier: MOTION_TOKENS.lenis.wheelMultiplier,
      touchMultiplier: MOTION_TOKENS.lenis.touchMultiplier,
      anchors: MOTION_TOKENS.lenis.anchors,
      allowNestedScroll: MOTION_TOKENS.lenis.allowNestedScroll,
      stopInertiaOnNavigate: MOTION_TOKENS.lenis.stopInertiaOnNavigate,
      respectReducedMotion: MOTION_TOKENS.lenis.respectReducedMotion,
      prevent: (node) => Boolean(node.closest(NESTED_PREVENT_SELECTOR)),
    });

    lenisRef.current = lenis;
    registerGlobalLenis(lenis);

    let lastDirectionY = lenis.scroll;

    const handleScroll = (instance: Lenis) => {
      ScrollTrigger.update();

      const scrollY = instance.scroll;
      const deltaFromAnchor = scrollY - lastDirectionY;
      let direction = resolveDirection(deltaFromAnchor, MOTION_TOKENS.lenis.directionThresholdPx);
      if (direction !== "idle") {
        lastDirectionY = scrollY;
      } else if (Math.abs(instance.velocity) > 0.2) {
        direction = instance.direction > 0 ? "down" : instance.direction < 0 ? "up" : "idle";
      }

      const { smoothedVelocity, normalizedVelocity } = computeVelocityMetrics(
        instance.velocity,
        false
      );

      const liveRouteKey = `${window.location.pathname}${window.location.search}`;
      if (!isRestoringRef.current && liveRouteKey === activeRouteKeyRef.current) {
        saveRouteScrollPosition(activeRouteKeyRef.current, scrollY);
      }

      updateScrollSnapshot({
        scrollY,
        targetScroll: instance.targetScroll,
        limit: instance.limit,
        progress: instance.progress,
        velocity: instance.velocity,
        smoothedVelocity,
        normalizedVelocity,
        direction,
        isScrolling: Boolean(instance.isScrolling),
        isSmooth: true,
      });

      scheduleIdleSettle();
    };

    lenis.on("scroll", handleScroll);

    // Emit initial hydrated snapshot matching current window scroll (preserves refresh position)
    updateScrollSnapshot({
      scrollY: lenis.scroll,
      targetScroll: lenis.targetScroll,
      limit: lenis.limit,
      progress: lenis.progress,
      velocity: 0,
      smoothedVelocity: 0,
      normalizedVelocity: 0,
      direction: "idle",
      isScrolling: false,
      isSmooth: true,
    });

    const removeTicker = addTrackedTickerCallback((time: number) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", handleScroll);
      removeTicker();
      lenis.destroy();
      lenisRef.current = null;
      registerGlobalLenis(null);
      resetVelocityMetrics();
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
    };
  }, [isReducedMotion]);

  // App Router pathname change coordination (without recreating Lenis!)
  useEffect(() => {
    const isRouteChange = previousPathnameRef.current !== pathname;
    const nextKey = getCurrentRouteKey(pathname);

    if (!isRouteChange) {
      activeRouteKeyRef.current = nextKey;
      if (getSavedRouteScrollPosition(nextKey) === undefined) {
        saveRouteScrollPosition(nextKey, getScrollPosition());
      }
      return;
    }

    previousPathnameRef.current = pathname;
    activeRouteKeyRef.current = nextKey;

    // Release transient overlay locks while preserving persistent preloader/transition locks
    releaseTransientScrollLocks();

    const wasPopState = isPopStateRef.current;
    isPopStateRef.current = false;

    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const restoredY = wasPopState ? getSavedRouteScrollPosition(nextKey) : undefined;

    // Guard savedRoutePositions against transient browser scroll-clamping events
    // across ALL route transitions (forward pushes AND popstate) until destination settles.
    isRestoringRef.current = true;

    const resolveScroll = () => {
      resolveDestinationScroll(nextKey, { isPopState: wasPopState, savedY: restoredY, hash });
      isRestoringRef.current = false;
    };

    let archiveObserver: MutationObserver | undefined;
    let innerRafId: number | null = null;
    const outerRafId = window.requestAnimationFrame(() => {
      const archive = pathname === "/work" ? document.querySelector("[data-work-page]") : null;
      // Applying the saved offset against the initial list can clamp it before grid rows mount.
      if (archive && !archive.hasAttribute("data-work-scroll-ready")) {
        archiveObserver = new MutationObserver(() => {
          if (!archive.hasAttribute("data-work-scroll-ready")) return;
          archiveObserver?.disconnect();
          innerRafId = window.requestAnimationFrame(resolveScroll);
        });
        archiveObserver.observe(archive, {
          attributes: true,
          attributeFilter: ["data-work-scroll-ready"],
        });
        return;
      }

      // History may need an extra frame for the browser to commit the full route height.
      if (wasPopState) innerRafId = window.requestAnimationFrame(resolveScroll);
      else resolveScroll();
    });

    return () => {
      archiveObserver?.disconnect();
      window.cancelAnimationFrame(outerRafId);
      if (innerRafId !== null) {
        window.cancelAnimationFrame(innerRafId);
      }
      isRestoringRef.current = false;
    };
  }, [pathname]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: { immediate?: boolean }) => {
      if (typeof target === "number") {
        scrollToPosition(target, options);
      } else if (typeof target === "string" && target.startsWith("#")) {
        scrollToAnchor(target, options);
      } else {
        scrollToElement(target, options);
      }
    },
    []
  );

  const stop = useCallback(() => {
    pauseSmoothScroll();
  }, []);

  const start = useCallback(() => {
    resumeSmoothScroll();
  }, []);

  const value = useMemo<ExtendedSmoothScrollController>(
    () => ({
      isEnabled: !isReducedMotion,
      isReducedMotion,
      scrollTo,
      stop,
      start,
      scrollToTop,
      scrollToBottom,
      scrollToElement,
      scrollToPosition,
      scrollToAnchor,
      getScrollPosition,
      getScrollProgress,
      pauseSmoothScroll,
      resumeSmoothScroll,
    }),
    [isReducedMotion, scrollTo, stop, start]
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): ExtendedSmoothScrollController {
  return useContext(SmoothScrollContext);
}
