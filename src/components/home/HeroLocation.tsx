"use client";

import { LocationBadge } from "@/components/shared/LocationBadge";
import { homepageHeroConfig } from "@/config/homepage";
import { cn } from "@/lib/utils";
import { useHeroEntranceState } from "./HeroEntrance";

export interface HeroLocationProps {
  /** "hanger" for left-edge desktop pill; "compact" for mobile/tablet bottom bar */
  variant?: "hanger" | "compact";
  className?: string;
}

/**
 * Hero adapter connecting `LocationBadge` (with orthographic 3D rotating `AnimatedGlobe`)
 * directly to centralized `homepageHeroConfig` and the unified hero motion pause state.
 * Never requests browser geolocation.
 */
export function HeroLocation({ variant = "hanger", className }: HeroLocationProps) {
  const { location, globe } = homepageHeroConfig;
  const { isDecorativeMotionPaused } = useHeroEntranceState();

  if (!location.showLocation) {
    return null;
  }

  return (
    <div data-hero-location="" className={cn("inline-flex", className)}>
      <LocationBadge
        variant={variant}
        prefix={location.prefix}
        shortLabel={location.shortLabel}
        fullLabel={location.fullLabel}
        showGlobe={location.showGlobe}
        animated={globe.animationEnabled}
        paused={isDecorativeMotionPaused}
        rotationDuration={globe.rotationDuration}
        axialTilt={globe.axialTilt}
      />
    </div>
  );
}
