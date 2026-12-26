"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { createMediaParallax } from "@/lib/animations";

export interface UseMediaParallaxOptions {
  enabled?: boolean;
  /** Natural media aspect ratio (width / height) for overscan-safe travel */
  naturalAspect?: number;
  maxTravelPx?: number;
}

/**
 * Overscan-safe scroll-driven media parallax lifecycle (Prompt 18 Sections 21–23).
 * Disabled under reduced motion, re-created when motion preferences change, and cleaned up on
 * unmount / project change without touching unrelated ScrollTriggers.
 */
export function useMediaParallax(
  wrapperRef: RefObject<HTMLElement | null>,
  layerRef: RefObject<HTMLElement | null>,
  { enabled = true, naturalAspect, maxTravelPx }: UseMediaParallaxOptions = {}
): void {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const reduced = isReducedMotion || motionProfile === "reduced";
  const simplified = motionProfile === "simplified";

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const layer = layerRef.current;
    if (!wrapper || !layer || !enabled || reduced) return;

    let cleanup: (() => void) | null = null;
    try {
      cleanup = createMediaParallax({ wrapper, layer, naturalAspect, simplified, maxTravelPx });
    } catch {
      // Fail open: media stays static and fully visible
    }

    return () => {
      cleanup?.();
      cleanup = null;
    };
  }, [wrapperRef, layerRef, enabled, reduced, simplified, naturalAspect, maxTravelPx]);
}
