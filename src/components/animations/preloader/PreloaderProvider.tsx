"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { preloaderConfig } from "@/config/preloader";
import {
  clearPreloaderSessionPlayback,
  getPreloaderRuntimeSnapshot,
  hasPreloaderPlayedInSession,
  isSessionStorageAvailable,
  lockScroll,
  markPreloaderPlayedInSession,
  MOTION_TOKENS,
  refreshScrollTrigger,
  registerPreloaderCompleteCallback,
  scrollToAnchor,
  subscribePreloaderRuntimeSnapshot,
  unlockScroll,
  updatePreloaderRuntimeSnapshot,
} from "@/lib/animations";
import {
  getUserMotionPreference,
  resolveEffectiveReducedMotion,
} from "@/lib/interactions/motion-preference";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import type {
  PreloaderContextValue,
  PreloaderPlaybackMode,
  PreloaderRuntimeSnapshot,
  PreloaderState,
} from "@/types/preloader";
import { Preloader } from "./Preloader";

const SSR_SNAPSHOT: PreloaderRuntimeSnapshot = {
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

const PreloaderContext = createContext<PreloaderContextValue>({
  ...SSR_SNAPSHOT,
  startPreloader: () => {},
  skipPreloader: () => {},
  completePreloader: () => {},
  failPreloader: () => {},
  resetSessionPlayback: () => {},
  onPreloaderComplete: () => () => {},
});

export interface PreloaderProviderProps {
  children: ReactNode;
}

/**
 * Predictable preloader state machine & lifecycle orchestrator.
 *
 * Responsibilities:
 * - Decides session eligibility on first client mount (Strict Mode safe, zero hydration mismatch).
 * - Acquires & releases ONLY its dedicated `"preloader"` scroll-lock token.
 * - Keeps underlying page content `inert` while the overlay covers the viewport so focus never
 *   escapes into hidden links, restoring normal focus behaviour cleanly on dismissal.
 * - Supports Escape dismissal, reduced-motion bypass, bounded failsafe recovery, direct-route
 *   `#hash` anchor preservation, and dev-only replay modes reusing the exact production UI.
 */
export function PreloaderProvider({ children }: PreloaderProviderProps) {
  const pathname = usePathname();
  const { capabilities, isReducedMotion } = useAnimationContext();

  const snapshot = useSyncExternalStore(
    subscribePreloaderRuntimeSnapshot,
    getPreloaderRuntimeSnapshot,
    () => SSR_SNAPSHOT
  );

  const runIdRef = useRef(0);
  const startTimestampRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
  const previousPathnameRef = useRef(pathname);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const initialHashHandledRef = useRef(false);

  const clearFailsafeTimer = useCallback(() => {
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const restoreFocusAfterDismiss = useCallback(() => {
    if (typeof document === "undefined") {
      return;
    }

    const prev = previousFocusRef.current;
    previousFocusRef.current = null;

    const active = document.activeElement;
    const focusWasInsidePreloader =
      active instanceof HTMLElement && Boolean(active.closest("[data-curved-overlay]"));

    if (prev && prev.isConnected) {
      window.requestAnimationFrame(() => {
        prev.focus({ preventScroll: true });
      });
      return;
    }

    if (focusWasInsidePreloader && active instanceof HTMLElement) {
      active.blur();
    }
  }, []);

  const finalizePreloader = useCallback(
    (
      terminalState: Extract<PreloaderState, "completed" | "skipped" | "failed">,
      errorMessage: string | null = null,
      options?: { persistSession?: boolean; isInitialLoad?: boolean }
    ) => {
      clearFailsafeTimer();
      unlockScroll(preloaderConfig.scrollLockToken);

      const persistSession = options?.persistSession ?? true;
      if (persistSession) {
        markPreloaderPlayedInSession();
      }

      const elapsedMs =
        startTimestampRef.current !== null
          ? Math.round(performance.now() - startTimestampRef.current)
          : null;
      startTimestampRef.current = null;

      updatePreloaderRuntimeSnapshot({
        state: terminalState,
        hasPlayedInSession: persistSession ? true : hasPreloaderPlayedInSession(),
        sessionStorageAvailable: isSessionStorageAvailable(),
        lastDurationMs: elapsedMs,
        lastError: errorMessage,
      });

      restoreFocusAfterDismiss();

      // Release layout measurements and honor direct-entry #hash anchors cleanly
      window.requestAnimationFrame(() => {
        if (!initialHashHandledRef.current && options?.isInitialLoad !== false) {
          initialHashHandledRef.current = true;
          const hash = window.location.hash;
          if (hash) {
            scrollToAnchor(hash, {
              immediate: resolveEffectiveReducedMotion(
                window.matchMedia(MOTION_TOKENS.mediaQueries.reducedMotion).matches,
                getUserMotionPreference()
              ),
              updateHash: false,
              focusTarget: true,
            });
          }
        }
        refreshScrollTrigger();
      });
    },
    [clearFailsafeTimer, restoreFocusAfterDismiss]
  );

  const failPreloader = useCallback(
    (reason = "Unexpected preloader failure") => {
      finalizePreloader("failed", reason, { persistSession: true });
    },
    [finalizePreloader]
  );

  const completePreloader = useCallback(() => {
    finalizePreloader("completed", null, { persistSession: true });
  }, [finalizePreloader]);

  const skipPreloader = useCallback(() => {
    finalizePreloader("skipped", null, { persistSession: true });
  }, [finalizePreloader]);

  const startPreloader = useCallback(
    (mode: PreloaderPlaybackMode = "full") => {
      if (typeof window === "undefined") {
        return;
      }

      // Guard against multiple simultaneous preloader timelines
      clearFailsafeTimer();

      if (document.activeElement instanceof HTMLElement) {
        previousFocusRef.current = document.activeElement;
      }

      const nextRunId = runIdRef.current + 1;
      runIdRef.current = nextRunId;
      startTimestampRef.current = performance.now();

      lockScroll(preloaderConfig.scrollLockToken, { persistAcrossRouteChange: true });

      const currentSnap = getPreloaderRuntimeSnapshot();
      updatePreloaderRuntimeSnapshot({
        state: "initializing",
        mode,
        sessionStorageAvailable: isSessionStorageAvailable(),
        playCount: currentSnap.playCount + 1,
        lastError: null,
      });

      // Bounded fail-safe timeout guarantees the website can never remain stuck
      failsafeTimerRef.current = window.setTimeout(
        () => {
          if (runIdRef.current === nextRunId && getPreloaderRuntimeSnapshot().isActive) {
            failPreloader("Preloader exceeded bounded failsafe duration");
          }
        },
        mode === "curve-exit-only"
          ? preloaderConfig.timings.quickExitDurationMs + 200
          : preloaderConfig.timings.failSafeTimeoutMs
      );
    },
    [clearFailsafeTimer, failPreloader]
  );

  const resetSessionPlayback = useCallback(() => {
    clearPreloaderSessionPlayback();
    updatePreloaderRuntimeSnapshot({
      hasPlayedInSession: false,
      sessionStorageAvailable: isSessionStorageAvailable(),
      lastError: null,
    });
  }, []);

  const handleStageChange = useCallback(
    (stage: Extract<PreloaderState, "greetings" | "exiting">) => {
      if (!getPreloaderRuntimeSnapshot().isActive) {
        return;
      }
      updatePreloaderRuntimeSnapshot({ state: stage });
    },
    []
  );

  // Keep server-rendered content available immediately. A quick home intro may play
  // while the initial document is still loading, and native load can end it early.
  useEffect(() => {
    const prefersReduced = resolveEffectiveReducedMotion(
      window.matchMedia(MOTION_TOKENS.mediaQueries.reducedMotion).matches,
      getUserMotionPreference()
    );
    if (
      !preloaderConfig.enabled ||
      pathname !== "/" ||
      window.location.hash ||
      window.scrollY > 0 ||
      document.readyState === "complete" ||
      performance.now() > preloaderConfig.timings.autoStartWindowMs ||
      (document.activeElement && document.activeElement !== document.body) ||
      prefersReduced ||
      (preloaderConfig.playOncePerSession && hasPreloaderPlayedInSession())
    ) {
      finalizePreloader("skipped", null, { persistSession: true, isInitialLoad: true });
      return;
    }

    startPreloader("curve-exit-only");
    const run = runIdRef.current;
    const finishOnLoad = () => {
      if (runIdRef.current === run && getPreloaderRuntimeSnapshot().isActive) {
        completePreloader();
      }
    };
    window.addEventListener("load", finishOnLoad, { once: true });

    return () => {
      window.removeEventListener("load", finishOnLoad);
      // Cleanup for React Strict Mode double-invoke or full provider unmount:
      // never persist "seen" on aborted mount so Strict Mode's second mount still plays cleanly.
      clearFailsafeTimer();
      unlockScroll(preloaderConfig.scrollLockToken);
    };
    // Run exclusively on initial mount of the root provider
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If the user switches to prefers-reduced-motion mid-playback, dismiss spatial motion immediately
  useEffect(() => {
    if (isReducedMotion && snapshot.isActive && snapshot.mode !== "reduced-motion-preview") {
      skipPreloader();
    }
  }, [isReducedMotion, snapshot.isActive, snapshot.mode, skipPreloader]);

  // If browser Back/Forward or external navigation occurs mid-preloader, dismiss cleanly
  useEffect(() => {
    const isRouteChange = previousPathnameRef.current !== pathname;
    previousPathnameRef.current = pathname;

    if (isRouteChange && getPreloaderRuntimeSnapshot().isActive) {
      skipPreloader();
    }
  }, [pathname, skipPreloader]);

  // Escape key dismissal while preloader is active
  useEffect(() => {
    if (!snapshot.isActive) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        skipPreloader();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [snapshot.isActive, skipPreloader]);

  const useSimplifiedCurve =
    capabilities.isTouchDevice ||
    capabilities.isMobile ||
    capabilities.motionProfile === "simplified";

  const value = useMemo<PreloaderContextValue>(
    () => ({
      ...snapshot,
      startPreloader,
      skipPreloader,
      completePreloader,
      failPreloader,
      resetSessionPlayback,
      onPreloaderComplete: registerPreloaderCompleteCallback,
    }),
    [
      snapshot,
      startPreloader,
      skipPreloader,
      completePreloader,
      failPreloader,
      resetSessionPlayback,
    ]
  );

  return (
    <PreloaderContext.Provider value={value}>
      <div
        data-preloader-content=""
        className="flex min-h-dvh flex-1 flex-col"
        inert={snapshot.isActive || undefined}
      >
        {children}
      </div>

      {snapshot.isActive ? (
        <Preloader
          key={snapshot.playCount}
          runId={snapshot.playCount}
          mode={snapshot.mode}
          useSimplifiedCurve={useSimplifiedCurve}
          onStageChange={handleStageChange}
          onComplete={completePreloader}
          onSkip={skipPreloader}
          onError={failPreloader}
        />
      ) : null}
    </PreloaderContext.Provider>
  );
}

export function usePreloaderContext(): PreloaderContextValue {
  return useContext(PreloaderContext);
}
