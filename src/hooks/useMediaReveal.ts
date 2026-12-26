"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { createMediaReveal, type MediaRevealMode } from "@/lib/animations";

export interface UseMediaRevealOptions {
  mode: MediaRevealMode;
  trigger: "immediate" | "scroll";
  enabled?: boolean;
  /** Increment to replay (dev playground) */
  replayKey?: number;
}

/**
 * Scoped media reveal lifecycle (Prompt 18 Section 12 & 52).
 * Waits for preloader + route transition readiness, settles instantly under reduced motion,
 * and always leaves the media visible on cleanup (`data-reveal-state="done"`).
 */
export function useMediaReveal(
  rootRef: RefObject<HTMLElement | null>,
  innerRef: RefObject<HTMLElement | null>,
  { mode, trigger, enabled = true, replayKey = 0 }: UseMediaRevealOptions
): void {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: routePhase } = usePageTransition();

  const reduced = isReducedMotion || motionProfile === "reduced";
  const simplified = motionProfile === "simplified";
  const isReady = !isPreloaderActive && routePhase === "idle";

  useEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;

    if (!enabled || reduced) {
      root.dataset.revealState = "done";
      return;
    }

    if (!isReady) return;

    let cleanup: (() => void) | null = null;
    try {
      cleanup = createMediaReveal(root, inner, { mode, trigger, simplified });
    } catch {
      root.dataset.revealState = "done";
    }

    return () => {
      cleanup?.();
      cleanup = null;
    };
  }, [rootRef, innerRef, mode, trigger, enabled, reduced, simplified, isReady, replayKey]);
}
