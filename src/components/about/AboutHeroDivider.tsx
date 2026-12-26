"use client";

import type { RefObject } from "react";
import { cn } from "@/lib/utils";
import { AboutGlobeBadge } from "./AboutGlobeBadge";

export interface AboutHeroDividerProps {
  dividerRef?: RefObject<HTMLDivElement | null>;
  globeEntranceRef?: RefObject<HTMLDivElement | null>;
  globeParallaxRef?: RefObject<HTMLDivElement | null>;
  showGlobe?: boolean;
  globeAnimated?: boolean;
  globePaused?: boolean;
  className?: string;
}

/**
 * Full-width editorial hairline divider intersected cleanly on the right by the
 * Electric Blue `AboutGlobeBadge` (Prompt 21 Sections 14–16).
 */
export function AboutHeroDivider({
  dividerRef,
  globeEntranceRef,
  globeParallaxRef,
  showGlobe = true,
  globeAnimated = true,
  globePaused = false,
  className,
}: AboutHeroDividerProps) {
  return (
    <div data-about-hero-divider-row="" className={cn("about-hero-divider-row", className)}>
      <div
        ref={dividerRef}
        role="presentation"
        aria-hidden="true"
        data-about-hero-divider=""
        className="about-hero-divider"
      />
      {showGlobe ? (
        <AboutGlobeBadge
          entranceRef={globeEntranceRef}
          parallaxRef={globeParallaxRef}
          animated={globeAnimated}
          paused={globePaused}
        />
      ) : null}
    </div>
  );
}
