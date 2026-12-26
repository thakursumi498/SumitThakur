"use client";

import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { StatusIndicator, type AvailabilityStatus } from "@/components/shared/StatusIndicator";
import { cn } from "@/lib/utils";

export interface FooterAvailabilityProps {
  status: AvailabilityStatus;
  label?: string | null;
  className?: string;
}

/**
 * Reuses centralized `StatusIndicator` inside Global Footer (Phase 7.5 Section 13).
 * Strictly returns `null` when unconfigured or hidden — never claims fake availability.
 */
export function FooterAvailability({ status, label, className }: FooterAvailabilityProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const paused = isReducedMotion || motionProfile === "reduced";

  if (status === "hidden" || status === "unconfigured") {
    return null;
  }

  return (
    <div data-footer-availability={status} className={cn("inline-flex", className)}>
      <StatusIndicator
        status={status}
        label={label ?? undefined}
        pulse={!paused}
        paused={paused}
        tone="hero"
      />
    </div>
  );
}
