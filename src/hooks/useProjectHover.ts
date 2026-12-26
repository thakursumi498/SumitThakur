"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { useNavigation } from "@/hooks/useNavigation";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { getPointerSnapshot, subscribeScrollSelector } from "@/lib/animations";
import type { ProjectListing } from "@/types";

export interface UseProjectHoverOptions {
  projects: readonly ProjectListing[];
  disabled?: boolean;
  /** Optional container ref for scroll-away detection while pointer is stationary */
  listRef?: React.RefObject<HTMLElement | null>;
}

export interface UseProjectHoverResult {
  activeProjectId: string | null;
  activeIndex: number;
  isPreviewVisible: boolean;
  isInteractiveHoverEnabled: boolean;
  entryPointRef: React.RefObject<{ x: number; y: number } | null>;
  handleProjectEnter: (project: ProjectListing, clientX?: number, clientY?: number) => void;
  handleListLeave: () => void;
  clearActiveProject: () => void;
}

/**
 * Centralized rapid-hover state controller for Selected Work rows (Prompt 15 Sections 17–19).
 *
 * Coordinates:
 * - Instant retargeting on rapid hover zig-zags across multiple rows.
 * - Synchronized `CursorProvider` `"project"` (`View`) cursor activation & guaranteed reset.
 * - Automatic dismissal when the navigation drawer opens, route transitions start,
 *   the browser tab becomes hidden, touch input occurs, or scroll exits the project list.
 */
export function useProjectHover({
  projects,
  disabled = false,
  listRef,
}: UseProjectHoverOptions): UseProjectHoverResult {
  const cursorEntryId = useId();
  const { capabilities, isReducedMotion } = useAnimationContext();
  const { isSuppressed, pushCursorState, popCursorState } = useCursorContext();
  const { isOpen: isNavOpen } = useNavigation();
  const { phase: transitionPhase } = usePageTransition();

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const entryPointRef = useRef<{ x: number; y: number } | null>(null);
  const activeIdRef = useRef<string | null>(null);

  const isInteractiveHoverEnabled =
    !disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  const isBlocked = isSuppressed || isNavOpen || transitionPhase !== "idle";

  const clearActiveProject = useCallback(() => {
    if (activeIdRef.current !== null) {
      activeIdRef.current = null;
      setActiveProjectId(null);
    }
    popCursorState(cursorEntryId);
  }, [cursorEntryId, popCursorState]);

  const handleProjectEnter = useCallback(
    (project: ProjectListing, clientX?: number, clientY?: number) => {
      if (!isInteractiveHoverEnabled || isBlocked) {
        return;
      }

      if (typeof clientX === "number" && typeof clientY === "number") {
        entryPointRef.current = { x: clientX, y: clientY };
      }

      if (activeIdRef.current !== project.id) {
        activeIdRef.current = project.id;
        setActiveProjectId(project.id);
      }

      pushCursorState({
        id: cursorEntryId,
        mode: "project",
        label: "View",
      });
    },
    [isInteractiveHoverEnabled, isBlocked, cursorEntryId, pushCursorState]
  );

  const handleListLeave = useCallback(() => {
    clearActiveProject();
  }, [clearActiveProject]);

  // Auto-reset whenever overlay opens, transition starts, capabilities downgrade, or tab hides
  useEffect(() => {
    if (!isInteractiveHoverEnabled || isBlocked) {
      queueMicrotask(() => {
        clearActiveProject();
      });
    }
  }, [isInteractiveHoverEnabled, isBlocked, clearActiveProject]);

  useEffect(() => {
    if (!isInteractiveHoverEnabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearActiveProject();
      }
    };

    const handleResize = () => {
      clearActiveProject();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
    };
  }, [isInteractiveHoverEnabled, clearActiveProject]);

  // Dismiss stale preview if page scrolls completely past the list while pointer is stationary
  useEffect(() => {
    if (!isInteractiveHoverEnabled || !listRef) return;

    return subscribeScrollSelector(
      (s) => s.isScrolling,
      (scrolling) => {
        if (scrolling || activeIdRef.current === null) return;
        const listEl = listRef.current;
        if (!listEl) return;
        const snap = getPointerSnapshot();
        if (!snap.hasMoved || snap.isTouchInput) {
          clearActiveProject();
          return;
        }
        const rect = listEl.getBoundingClientRect();
        const stillInside =
          snap.x >= rect.left &&
          snap.x <= rect.right &&
          snap.y >= rect.top &&
          snap.y <= rect.bottom;
        if (!stillInside) {
          clearActiveProject();
        }
      }
    );
  }, [isInteractiveHoverEnabled, listRef, clearActiveProject]);

  // Guaranteed unmount cleanup
  useEffect(() => {
    return () => {
      activeIdRef.current = null;
      popCursorState(cursorEntryId);
    };
  }, [cursorEntryId, popCursorState]);

  const activeIndex = activeProjectId
    ? projects.findIndex((item) => item.id === activeProjectId)
    : -1;

  // Cancel stale hover state & cursor mode if filtered projects omit the previously active item
  useEffect(() => {
    if (activeProjectId !== null && activeIndex < 0) {
      queueMicrotask(() => {
        clearActiveProject();
      });
    }
  }, [activeProjectId, activeIndex, clearActiveProject]);

  const isPreviewVisible = isInteractiveHoverEnabled && !isBlocked && activeIndex >= 0;

  return {
    activeProjectId,
    activeIndex,
    isPreviewVisible,
    isInteractiveHoverEnabled,
    entryPointRef,
    handleProjectEnter,
    handleListLeave,
    clearActiveProject,
  };
}
