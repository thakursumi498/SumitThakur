"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import type { gsap } from "@/lib/animations/gsap";
import type { Flip } from "@/lib/animations/flip";
import {
  animateFilteredProjects,
  captureProjectLayoutState,
  clearWorkItemInlineStyles,
  stabilizeArchiveScrollAfterTransition,
} from "@/lib/animations/projectFiltering";
import { animateProjectViewSwitch } from "@/lib/animations/projectLayout";
import type { WorkCategoryId, WorkViewMode } from "@/types";

export type WorkTransitionKind = "filter" | "view" | null;

export interface UseProjectLayoutTransitionOptions {
  containerRef: RefObject<HTMLElement | null>;
  activeCategory: WorkCategoryId;
  effectiveViewMode: WorkViewMode;
  projectKeysSignature: string;
  disabled?: boolean;
}

export interface UseProjectLayoutTransitionResult {
  isTransitioning: boolean;
  /** Call synchronously right before mutating category or view state */
  prepareTransition: (kind: Exclude<WorkTransitionKind, null>) => void;
  /** Cancel any in-flight Flip/filter transition safely (e.g. route navigation start) */
  cancelActiveTransition: () => void;
}

/**
 * React-19-safe GSAP `Flip` layout & filter transition coordinator (Prompt 16 Sections 26–30).
 *
 * Pattern:
 * 1. `prepareTransition(kind)` kills any running timeline, clears stale inline Flip styles,
 *    and captures `Flip.getState("[data-flip-id]")` synchronously *before* React updates state.
 * 2. React commits the new filtered list or List/Grid mode.
 * 3. `useLayoutEffect` fires synchronously post-commit and runs `Flip.from(state)` (or settles
 *    instantly under `prefers-reduced-motion`), guaranteeing zero flicker, zero stuck opacity,
 *    and clean rapid-click recovery (`All -> AI -> Full-Stack -> Grid -> List -> All`).
 */
export function useProjectLayoutTransition({
  containerRef,
  activeCategory,
  effectiveViewMode,
  projectKeysSignature,
  disabled = false,
}: UseProjectLayoutTransitionOptions): UseProjectLayoutTransitionResult {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { phase: routeTransitionPhase } = usePageTransition();

  const [isTransitioning, setIsTransitioning] = useState(false);

  const capturedStateRef = useRef<Flip.FlipState | null>(null);
  const pendingKindRef = useRef<WorkTransitionKind>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const effectiveReduced = disabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";

  const cancelActiveTransition = useCallback(() => {
    activeTimelineRef.current?.kill();
    activeTimelineRef.current = null;
    capturedStateRef.current = null;
    pendingKindRef.current = null;
    if (containerRef.current) {
      clearWorkItemInlineStyles(containerRef.current);
    }
    setIsTransitioning(false);
  }, [containerRef]);

  const prepareTransition = useCallback(
    (kind: Exclude<WorkTransitionKind, null>) => {
      const container = containerRef.current;
      activeTimelineRef.current?.kill();
      activeTimelineRef.current = null;

      if (!container || effectiveReduced) {
        capturedStateRef.current = null;
        pendingKindRef.current = kind;
        return;
      }

      capturedStateRef.current = captureProjectLayoutState(container);
      pendingKindRef.current = kind;
    },
    [containerRef, effectiveReduced]
  );

  // Cancel immediately if global route transition begins mid-filter
  useEffect(() => {
    if (routeTransitionPhase !== "idle") {
      queueMicrotask(() => cancelActiveTransition());
    }
  }, [routeTransitionPhase, cancelActiveTransition]);

  useLayoutEffect(() => {
    const kind = pendingKindRef.current;
    if (!kind) {
      return;
    }

    const container = containerRef.current;
    const prevState = capturedStateRef.current;
    pendingKindRef.current = null;
    capturedStateRef.current = null;

    if (!container) {
      return;
    }

    if (effectiveReduced) {
      clearWorkItemInlineStyles(container);
      stabilizeArchiveScrollAfterTransition();
      return;
    }

    queueMicrotask(() => setIsTransitioning(true));

    const onDone = () => {
      activeTimelineRef.current = null;
      setIsTransitioning(false);
    };

    try {
      activeTimelineRef.current =
        kind === "view"
          ? animateProjectViewSwitch(container, prevState, {
              nextView: effectiveViewMode,
              simplified: isSimplified,
              onComplete: onDone,
            })
          : animateFilteredProjects(container, prevState, {
              simplified: isSimplified,
              onComplete: onDone,
            });
    } catch {
      clearWorkItemInlineStyles(container);
      stabilizeArchiveScrollAfterTransition();
      onDone();
    }
  }, [
    containerRef,
    activeCategory,
    effectiveViewMode,
    projectKeysSignature,
    effectiveReduced,
    isSimplified,
  ]);

  useEffect(() => {
    return () => {
      activeTimelineRef.current?.kill();
      activeTimelineRef.current = null;
    };
  }, []);

  return {
    isTransitioning,
    prepareTransition,
    cancelActiveTransition,
  };
}
