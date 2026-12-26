"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { createBiographyProgressTracker } from "@/lib/animations";

export interface UseBiographyProgressOptions {
  sectionRef: RefObject<HTMLElement | null>;
  fillRef: RefObject<HTMLDivElement | null>;
  enabled?: boolean;
}

/**
 * Connects the biography reading progress track to the single global ScrollTrigger
 * instance without triggering per-frame React re-renders (Prompt 22 Section 25).
 */
export function useBiographyProgress({
  sectionRef,
  fillRef,
  enabled = true,
}: UseBiographyProgressOptions): void {
  const { isReducedMotion } = useAnimationContext();

  useEffect(() => {
    const section = sectionRef.current;
    const fill = fillRef.current;
    if (!enabled || !section || !fill) {
      return;
    }

    if (isReducedMotion) {
      fill.style.transform = "scaleY(1)";
      return () => {
        fill.style.transform = "";
      };
    }

    return createBiographyProgressTracker(section, fill);
  }, [sectionRef, fillRef, enabled, isReducedMotion]);
}
