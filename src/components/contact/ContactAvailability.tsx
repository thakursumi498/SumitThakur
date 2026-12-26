"use client";

import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { StatusIndicator, type AvailabilityStatus } from "@/components/shared/StatusIndicator";
import { cn } from "@/lib/utils";

export interface ContactAvailabilityProps {
  status: AvailabilityStatus;
  label?: string | null;
  className?: string;
}

/**
 * Configuration-driven availability indicator for `/contact` (Phase 7.1 Section 16).
 * Strictly hides itself when status is `"hidden"` or `"unconfigured"` — never claims
 * availability without verified owner configuration.
 */
export function ContactAvailability({ status, label, className }: ContactAvailabilityProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const isPaused = isReducedMotion || motionProfile === "reduced";

  if (status === "hidden" || status === "unconfigured") {
    return null;
  }

  return (
    <div data-contact-availability={status} className={cn("inline-flex", className)}>
      <StatusIndicator
        status={status}
        label={label ?? undefined}
        pulse={!isPaused}
        paused={isPaused}
        tone="hero"
      />
    </div>
  );
}
