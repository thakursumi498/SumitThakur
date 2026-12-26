"use client";

import { useRef, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useBiographyProgress } from "@/hooks/useBiographyProgress";
import { cn } from "@/lib/utils";

export interface BiographyReadingProgressProps {
  sectionRef: RefObject<HTMLElement | null>;
  enabled?: boolean;
  className?: string;
}

/**
 * Quiet 1.5px vertical Electric Blue reading progress indicator scoped exclusively
 * to the biography chapter stream (Prompt 22 Section 25). Zero per-frame React renders.
 * Automatically hidden under `prefers-reduced-motion: reduce` for parity with static mode.
 */
export function BiographyReadingProgress({
  sectionRef,
  enabled = true,
  className,
}: BiographyReadingProgressProps) {
  const fillRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion } = useAnimationContext();
  const isVisible = enabled && !isReducedMotion;

  useBiographyProgress({
    sectionRef,
    fillRef,
    enabled: isVisible,
  });

  if (!isVisible) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-bio-reading-progress=""
      className={cn("bio-progress-track", className)}
    >
      <div ref={fillRef} className="bio-progress-fill" />
    </div>
  );
}
