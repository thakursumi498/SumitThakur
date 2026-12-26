"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { CURSOR_MODES, DEFAULT_CURSOR_TUNING, INTERACTION_CONFIG } from "@/config/interactions";
import { featureFlags } from "@/lib/interactions/feature-flags";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import {
  getPointerSnapshot,
  subscribePointerSnapshot,
  subscribeScrollSelector,
} from "@/lib/animations";
import type {
  CursorContextValue,
  CursorMode,
  CursorStateEntry,
  CursorTuningOverrides,
} from "@/types/interactions";
import { CustomCursor } from "./CustomCursor";

const DEFAULT_CURSOR_CONTEXT: CursorContextValue = {
  mode: "default",
  label: "",
  isEnabled: false,
  isSuppressed: false,
  isHidden: false,
  tuning: DEFAULT_CURSOR_TUNING,
  setCursorMode: () => {},
  setCursorLabel: () => {},
  pushCursorState: () => {},
  popCursorState: () => {},
  resetCursor: () => {},
  hideCursor: () => {},
  showCursor: () => {},
  setTuningOverrides: () => {},
  resetTuningOverrides: () => {},
};

const CursorContext = createContext<CursorContextValue>(DEFAULT_CURSOR_CONTEXT);

const DATA_CURSOR_ALIAS: Record<string, { mode: CursorMode; label?: string }> = {
  view: { mode: "project", label: "View" },
  next: { mode: "project", label: "Next" },
  project: { mode: "project", label: "View" },
  explore: { mode: "project", label: "Explore" },
  drag: { mode: "drag", label: "Drag" },
  media: { mode: "media", label: "Play" },
  play: { mode: "media", label: "Play" },
  pause: { mode: "media", label: "Pause" },
  link: { mode: "link" },
  external: { mode: "external" },
  contact: { mode: "contact" },
  hidden: { mode: "hidden" },
  default: { mode: "default" },
};

export interface CursorProviderProps {
  children: ReactNode;
}

/**
 * Global pointer & contextual cursor coordinator (Prompt 09).
 *
 * - Activates strictly on fine-pointer + hover-capable + non-reduced-motion devices.
 * - Never applies global `cursor: none` — native cursor remains intact everywhere.
 * - Coordinates automatically with PreloaderProvider, TransitionProvider, text inputs,
 *   touch fallback on hybrid devices, nested CursorTargets, and App Router route changes.
 */
export function CursorProvider({ children }: CursorProviderProps) {
  const pathname = usePathname();
  const { capabilities, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: transitionPhase } = usePageTransition();

  const [stack, setStack] = useState<CursorStateEntry[]>([]);
  const [manualHidden, setManualHidden] = useState(false);
  const [inputSuppressed, setInputSuppressed] = useState(false);
  const [touchSuppressed, setTouchSuppressed] = useState(false);
  const [tuning, setTuning] = useState<CursorTuningOverrides>(DEFAULT_CURSOR_TUNING);

  const delegatedIdRef = useRef<string | null>(null);
  const previousPathnameRef = useRef(pathname);

  const isFinePointerEligible =
    featureFlags.customCursorEnabled &&
    capabilities.hasFinePointer &&
    capabilities.canHover &&
    !isReducedMotion;

  const isSuppressed =
    isPreloaderActive ||
    transitionPhase !== "idle" ||
    manualHidden ||
    inputSuppressed ||
    touchSuppressed;

  const isEnabled = isFinePointerEligible && !isSuppressed;

  const pushCursorState = useCallback((entry: CursorStateEntry) => {
    setStack((prev) => {
      const filtered = prev.filter((item) => item.id !== entry.id);
      return [...filtered, entry];
    });
  }, []);

  const popCursorState = useCallback((id: string) => {
    setStack((prev) => {
      if (!prev.some((item) => item.id === id)) return prev;
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const setCursorMode = useCallback((mode: CursorMode, label?: string) => {
    setStack((prev) => {
      const filtered = prev.filter((item) => item.id !== "imperative-cursor");
      if (mode === "default" && !label) {
        return filtered;
      }
      return [...filtered, { id: "imperative-cursor", mode, label }];
    });
  }, []);

  const setCursorLabel = useCallback((label: string) => {
    setStack((prev) => {
      if (prev.length === 0) {
        return [{ id: "imperative-cursor", mode: "project", label }];
      }
      const next = [...prev];
      const top = next[next.length - 1];
      if (!top) return prev;
      next[next.length - 1] = { ...top, label };
      return next;
    });
  }, []);

  const resetCursor = useCallback(() => {
    delegatedIdRef.current = null;
    setStack([]);
    setManualHidden(false);
    setInputSuppressed(false);
  }, []);

  const hideCursor = useCallback(() => {
    setManualHidden(true);
  }, []);

  const showCursor = useCallback(() => {
    setManualHidden(false);
  }, []);

  const setTuningOverrides = useCallback((patch: Partial<CursorTuningOverrides>) => {
    setTuning((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetTuningOverrides = useCallback(() => {
    setTuning(DEFAULT_CURSOR_TUNING);
  }, []);

  // Automatically reset stale cursor state on App Router navigation
  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;
      delegatedIdRef.current = null;
      // Queue microtask avoids sync setState-in-effect lint while clearing immediately on route swap
      queueMicrotask(() => {
        setStack([]);
        setInputSuppressed(false);
      });
    }
  }, [pathname]);

  useEffect(() => {
    if (transitionPhase !== "idle") queueMicrotask(resetCursor);
  }, [resetCursor, transitionPhase]);

  // Hybrid device detection: suppress custom cursor immediately upon touch input
  useEffect(() => {
    if (!isFinePointerEligible) {
      return;
    }

    return subscribePointerSnapshot((snap) => {
      setTouchSuppressed((prev) => (prev === snap.isTouchInput ? prev : snap.isTouchInput));
    });
  }, [isFinePointerEligible]);

  // Reset cursor state cleanly when the browser tab becomes hidden (Prompt 15 Section 19)
  useEffect(() => {
    if (!isFinePointerEligible) {
      return;
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        delegatedIdRef.current = null;
        setStack([]);
        setInputSuppressed(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isFinePointerEligible]);

  // Clear stale hover cursor states if page scrolls away underneath a stationary pointer
  useEffect(() => {
    if (!isFinePointerEligible) {
      return;
    }

    return subscribeScrollSelector(
      (s) => s.isScrolling,
      (scrolling) => {
        if (scrolling) return;
        const snap = getPointerSnapshot();
        if (!snap.hasMoved || snap.isTouchInput) return;
        const underPointer = document.elementFromPoint(snap.x, snap.y);
        if (!underPointer) return;
        const stillInCursorZone = Boolean(
          underPointer.closest("[data-cursor], [data-cursor-target], [data-project-cursor-zone]")
        );
        if (!stillInCursorZone) {
          delegatedIdRef.current = null;
          setStack([]);
        }
      }
    );
  }, [isFinePointerEligible]);

  // Delegated detection for `[data-cursor]` targets and native input/textarea protection
  useEffect(() => {
    if (!isFinePointerEligible) {
      return;
    }

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (!(target instanceof Element)) return;

      // Always protect native cursor inside text fields & explicit hidden zones
      const nativeField = target.closest(INTERACTION_CONFIG.cursor.nativeCursorInputSelector);
      if (nativeField) {
        setInputSuppressed(true);
        return;
      }
      setInputSuppressed(false);

      // Ignore elements managed directly by <CursorTarget> (they manage stack directly)
      if (target.closest("[data-cursor-target]")) {
        if (delegatedIdRef.current) {
          popCursorState(delegatedIdRef.current);
          delegatedIdRef.current = null;
        }
        return;
      }

      const cursorEl = target.closest<HTMLElement>("[data-cursor]");
      if (!cursorEl) {
        if (delegatedIdRef.current) {
          popCursorState(delegatedIdRef.current);
          delegatedIdRef.current = null;
        }
        return;
      }

      const rawAttr = (cursorEl.getAttribute("data-cursor") ?? "default").toLowerCase();
      const customLabel = cursorEl.getAttribute("data-cursor-label") ?? undefined;
      const mapped = DATA_CURSOR_ALIAS[rawAttr];

      if (!mapped || mapped.mode === "default") {
        if (delegatedIdRef.current) {
          popCursorState(delegatedIdRef.current);
          delegatedIdRef.current = null;
        }
        return;
      }

      const entryId = "delegated-attr-cursor";
      delegatedIdRef.current = entryId;
      pushCursorState({
        id: entryId,
        mode: mapped.mode,
        label: customLabel ?? mapped.label,
      });
    };

    const handlePointerOut = (event: PointerEvent) => {
      const related = event.relatedTarget;
      if (related instanceof Element) {
        const stillInInput = Boolean(
          related.closest(INTERACTION_CONFIG.cursor.nativeCursorInputSelector)
        );
        if (!stillInInput) {
          setInputSuppressed(false);
        }
        if (related.closest("[data-cursor]") || related.closest("[data-cursor-target]")) {
          return;
        }
      }

      if (delegatedIdRef.current) {
        popCursorState(delegatedIdRef.current);
        delegatedIdRef.current = null;
      }
    };

    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("pointerout", handlePointerOut, { passive: true });

    return () => {
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
    };
  }, [isFinePointerEligible, pushCursorState, popCursorState]);

  const activeEntry = stack.length > 0 ? stack[stack.length - 1] : null;
  const activeMode: CursorMode = activeEntry ? activeEntry.mode : "default";
  const activeLabel =
    activeEntry?.label !== undefined ? activeEntry.label : CURSOR_MODES[activeMode].defaultLabel;

  const value = useMemo<CursorContextValue>(
    () => ({
      mode: activeMode,
      label: activeLabel,
      isEnabled,
      isSuppressed,
      isHidden: manualHidden || activeMode === "hidden",
      tuning,
      setCursorMode,
      setCursorLabel,
      pushCursorState,
      popCursorState,
      resetCursor,
      hideCursor,
      showCursor,
      setTuningOverrides,
      resetTuningOverrides,
    }),
    [
      activeMode,
      activeLabel,
      isEnabled,
      isSuppressed,
      manualHidden,
      tuning,
      setCursorMode,
      setCursorLabel,
      pushCursorState,
      popCursorState,
      resetCursor,
      hideCursor,
      showCursor,
      setTuningOverrides,
      resetTuningOverrides,
    ]
  );

  return (
    <CursorContext.Provider value={value}>
      {children}
      {isFinePointerEligible ? (
        <CustomCursor
          mode={activeMode}
          label={activeLabel}
          suppressed={isSuppressed}
          tuning={tuning}
        />
      ) : null}
    </CursorContext.Provider>
  );
}

export function useCursorContext(): CursorContextValue {
  return useContext(CursorContext);
}
