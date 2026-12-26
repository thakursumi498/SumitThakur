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
import { NAVIGATION_CONFIG } from "@/config/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import {
  isSameRouteDestination,
  lockScroll,
  resolveActiveRouteId,
  resolveRouteNavigationAppearance,
  resolveRouteTransitionTitle,
  subscribeScrollSnapshot,
  unlockScroll,
} from "@/lib/animations";
import type {
  NavigationAppearance,
  NavigationContextValue,
  NavigationState,
} from "@/types/navigation";

const DEFAULT_NAVIGATION_CONTEXT: NavigationContextValue = {
  state: "closed",
  isOpen: false,
  isBusy: false,
  activeRouteId: "home",
  pendingHref: null,
  appearance: "dark",
  isFloatingVisible: false,
  controlsId: NAVIGATION_CONFIG.controlsId,
  openMenu: () => {},
  closeMenu: () => {},
  toggleMenu: () => {},
  navigateTo: () => {},
  setAppearanceOverride: () => {},
  forceFloatingVisible: false,
  setForceFloatingVisible: () => {},
};

const NavigationContext = createContext<NavigationContextValue>(DEFAULT_NAVIGATION_CONTEXT);

export interface NavigationProviderProps {
  children: ReactNode;
}

/**
 * Centralized global navigation state machine & coordinator (Prompt 10).
 *
 * Manages:
 * - Predictable 6-state lifecycle (`closed | opening | open | closing | navigating | interrupted`)
 * - Hysteresis-stabilized floating menu visibility (zero per-frame React re-renders)
 * - Scoped `"navigation-menu"` scroll lock & clean handoff to `"page-transition"`
 * - Cursor reset on menu open, Escape dismissal, and focus restoration on close
 * - Auto-closing on external pathname/history changes and live reduced-motion updates
 */
export function NavigationProvider({ children }: NavigationProviderProps) {
  const pathname = usePathname();
  const { isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { resetCursor } = useCursorContext();
  const { navigate: navigateWithTransition, isTransitioning } = usePageTransition();

  const [state, setState] = useState<NavigationState>("closed");
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [appearanceOverride, setAppearanceOverride] = useState<NavigationAppearance | null>(null);
  const [scrollFloatingVisible, setScrollFloatingVisible] = useState(false);
  const [forceFloatingVisible, setForceFloatingVisible] = useState(false);

  const stateRef = useRef<NavigationState>("closed");
  const triggerRef = useRef<HTMLElement | null>(null);
  const previousPathnameRef = useRef(pathname);
  const failsafeTimerRef = useRef<number | null>(null);

  const updateState = useCallback((next: NavigationState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const clearFailsafe = useCallback(() => {
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const restoreTriggerFocus = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && trigger.isConnected) {
      window.requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, []);

  const finalizeClosed = useCallback(
    (restoreFocus: boolean) => {
      clearFailsafe();
      unlockScroll(NAVIGATION_CONFIG.scrollLockToken);
      setPendingHref(null);
      updateState("closed");
      if (restoreFocus) {
        restoreTriggerFocus();
      } else {
        triggerRef.current = null;
      }
    },
    [clearFailsafe, updateState, restoreTriggerFocus]
  );

  const openMenu = useCallback(
    (triggerEl?: HTMLElement | null) => {
      if (isPreloaderActive) return;

      const current = stateRef.current;
      if (current === "opening" || current === "open" || current === "navigating") {
        return;
      }

      if (triggerEl) {
        triggerRef.current = triggerEl;
      } else if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
        triggerRef.current = document.activeElement;
      }

      clearFailsafe();
      resetCursor();
      lockScroll(NAVIGATION_CONFIG.scrollLockToken, { persistAcrossRouteChange: false });
      updateState("opening");

      // Bounded failsafe guarantees opening state always settles cleanly
      failsafeTimerRef.current = window.setTimeout(() => {
        if (stateRef.current === "opening") {
          updateState("open");
        }
      }, 1500);
    },
    [isPreloaderActive, clearFailsafe, resetCursor, updateState]
  );

  const closeMenu = useCallback(
    (options?: { restoreFocus?: boolean; immediate?: boolean }) => {
      const current = stateRef.current;
      if (current === "closed") {
        return;
      }

      const shouldRestoreFocus = options?.restoreFocus ?? true;

      if (options?.immediate || isReducedMotion) {
        finalizeClosed(shouldRestoreFocus);
        return;
      }

      if (current === "closing") {
        return;
      }

      clearFailsafe();
      if (current === "opening") {
        updateState("interrupted");
      }
      updateState("closing");

      if (!shouldRestoreFocus) {
        triggerRef.current = null;
      }

      // Bounded failsafe guarantees overlay and scroll lock can never stay stuck
      failsafeTimerRef.current = window.setTimeout(() => {
        if (stateRef.current === "closing" || stateRef.current === "navigating") {
          finalizeClosed(shouldRestoreFocus);
        }
      }, 1200);
    },
    [isReducedMotion, finalizeClosed, clearFailsafe, updateState]
  );

  const toggleMenu = useCallback(
    (triggerEl?: HTMLElement | null) => {
      const current = stateRef.current;
      if (current === "closed" || current === "closing") {
        openMenu(triggerEl);
      } else {
        closeMenu({ restoreFocus: true });
      }
    },
    [openMenu, closeMenu]
  );

  const navigateTo = useCallback(
    (href: string) => {
      if (!href || stateRef.current === "navigating" || isTransitioning) {
        return;
      }

      // Clicking the active current route simply closes the menu without redundant transition
      if (isSameRouteDestination(pathname, href) && !href.includes("#")) {
        closeMenu({ restoreFocus: true });
        return;
      }

      clearFailsafe();
      triggerRef.current = null;
      setPendingHref(href);
      updateState("navigating");

      // Hand off cleanly: release navigation lock first so TransitionProvider's
      // active-lock guard admits the curved route curtain cleanly for the destination route.
      const delayMs = isReducedMotion ? 0 : 220;
      const transitionTitle = resolveRouteTransitionTitle(href);
      failsafeTimerRef.current = window.setTimeout(() => {
        unlockScroll(NAVIGATION_CONFIG.scrollLockToken);
        navigateWithTransition(href, { title: transitionTitle });
      }, delayMs);
    },
    [
      pathname,
      isTransitioning,
      closeMenu,
      clearFailsafe,
      updateState,
      isReducedMotion,
      navigateWithTransition,
    ]
  );

  // Hysteresis-stabilized scroll threshold listener (ZERO per-frame React re-renders)
  useEffect(() => {
    let visible = false;

    const evaluate = (scrollY: number) => {
      if (!visible && scrollY >= NAVIGATION_CONFIG.floatingShowThresholdPx) {
        visible = true;
        setScrollFloatingVisible(true);
      } else if (visible && scrollY <= NAVIGATION_CONFIG.floatingHideThresholdPx) {
        visible = false;
        setScrollFloatingVisible(false);
      }
    };

    evaluate(typeof window !== "undefined" ? window.scrollY : 0);

    return subscribeScrollSnapshot((snap) => {
      evaluate(snap.scrollY);
    });
  }, []);

  // Immediately close navigation & release scroll lock on browser Back/Forward (popstate)
  // before Next.js commits the destination route so overflow-hidden never blocks scroll restoration.
  useEffect(() => {
    const handlePopState = () => {
      if (stateRef.current !== "closed") {
        finalizeClosed(false);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [finalizeClosed]);

  // Automatically close navigation & clean locks on route change (including browser Back/Forward)
  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;
      queueMicrotask(() => {
        if (stateRef.current !== "closed") {
          finalizeClosed(false);
        }
      });
    }
  }, [pathname, finalizeClosed]);

  // Escape key dismissal while navigation overlay is active
  useEffect(() => {
    if (state === "closed") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu({ restoreFocus: true });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [state, closeMenu]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearFailsafe();
      unlockScroll(NAVIGATION_CONFIG.scrollLockToken);
    };
  }, [clearFailsafe]);

  const activeRouteId = resolveActiveRouteId(pathname);
  const routeAppearance = resolveRouteNavigationAppearance(pathname);
  const appearance = appearanceOverride ?? routeAppearance;

  const isOpen =
    state === "opening" || state === "open" || state === "closing" || state === "navigating";
  const isBusy = state === "opening" || state === "closing" || state === "navigating";
  const isFloatingVisible =
    !isPreloaderActive && (scrollFloatingVisible || forceFloatingVisible || isOpen);

  const value = useMemo<NavigationContextValue>(
    () => ({
      state,
      isOpen,
      isBusy,
      activeRouteId,
      pendingHref,
      appearance,
      isFloatingVisible,
      controlsId: NAVIGATION_CONFIG.controlsId,
      openMenu,
      closeMenu,
      toggleMenu,
      navigateTo,
      setAppearanceOverride,
      forceFloatingVisible,
      setForceFloatingVisible,
    }),
    [
      state,
      isOpen,
      isBusy,
      activeRouteId,
      pendingHref,
      appearance,
      isFloatingVisible,
      openMenu,
      closeMenu,
      toggleMenu,
      navigateTo,
      forceFloatingVisible,
    ]
  );

  // Internal lifecycle hooks exposed via context extension or symbol? Keep clean via custom event / ref callback:
  return (
    <NavigationContext.Provider value={value}>
      <NavigationStateBridgeContext.Provider
        value={useMemo(
          () => ({
            markOpened: () => {
              clearFailsafe();
              if (stateRef.current === "opening") {
                updateState("open");
              }
            },
            markClosed: () => {
              const shouldRestore = Boolean(triggerRef.current);
              finalizeClosed(shouldRestore);
            },
          }),
          [clearFailsafe, updateState, finalizeClosed]
        )}
      >
        {children}
      </NavigationStateBridgeContext.Provider>
    </NavigationContext.Provider>
  );
}

interface NavigationStateBridge {
  markOpened: () => void;
  markClosed: () => void;
}

const NavigationStateBridgeContext = createContext<NavigationStateBridge>({
  markOpened: () => {},
  markClosed: () => {},
});

export function useNavigationContext(): NavigationContextValue {
  return useContext(NavigationContext);
}

export function useNavigationBridge(): NavigationStateBridge {
  return useContext(NavigationStateBridgeContext);
}
