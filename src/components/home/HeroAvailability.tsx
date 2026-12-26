"use client";

import { StatusIndicator, type AvailabilityStatus } from "@/components/shared/StatusIndicator";
import { homepageHeroConfig } from "@/config/homepage";
import { cn } from "@/lib/utils";
import { useHeroEntranceState } from "./HeroEntrance";

export interface HeroAvailabilityProps {
  /** Optional status override for dev playground previews */
  statusOverride?: AvailabilityStatus;
  /** Optional label override for dev playground previews */
  labelOverride?: string;
  pulseOverride?: boolean;
  className?: string;
}

/**
 * Configuration-driven editorial hero availability indicator (Prompt 13 Sections 10–12).
 *
 * Strictly enforces the zero-fabrication rule:
 * - Reads `homepageHeroConfig.availability` (which defaults to `status: "hidden"`, `visible: false`
 *   until Sumit Thakur verifies availability in `src/config/site.ts`).
 * - Returns `null` when unverified or `"hidden"`.
 * - Coordinates its subtle CSS pulse cleanly with the unified hero motion pause & visibility state.
 */
export function HeroAvailability({
  statusOverride,
  labelOverride,
  pulseOverride,
  className,
}: HeroAvailabilityProps) {
  const { availability } = homepageHeroConfig;
  const { isDecorativeMotionPaused } = useHeroEntranceState();

  const resolvedStatus = statusOverride ?? (availability.visible ? availability.status : "hidden");
  if (resolvedStatus === "hidden") {
    return null;
  }

  const resolvedLabel = labelOverride ?? (availability.label || undefined);
  const resolvedPulse = pulseOverride ?? availability.pulseEnabled;

  return (
    <div data-hero-availability="" className={cn("mt-4", className)}>
      <StatusIndicator
        status={resolvedStatus}
        label={resolvedLabel}
        pulse={resolvedPulse}
        paused={isDecorativeMotionPaused}
        tone="hero"
        className="type-caption"
      />
    </div>
  );
}
