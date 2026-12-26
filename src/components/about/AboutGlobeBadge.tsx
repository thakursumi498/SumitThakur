"use client";

import type { RefObject } from "react";
import { AnimatedGlobe } from "@/components/shared/AnimatedGlobe";
import { aboutConfig } from "@/config/about";
import { cn } from "@/lib/utils";

export interface AboutGlobeBadgeProps {
  entranceRef?: RefObject<HTMLDivElement | null>;
  parallaxRef?: RefObject<HTMLDivElement | null>;
  background?: string;
  foreground?: string;
  rotationDuration?: number;
  rotationDirection?: "clockwise" | "counter-clockwise";
  axialTilt?: number;
  animated?: boolean;
  paused?: boolean;
  /** Render inside normal document flow (e.g. dev playground isolated badge specimen) */
  inline?: boolean;
  className?: string;
}

/**
 * Sculptural Electric Blue circular identity badge housing the single reused
 * `AnimatedGlobe` SVG engine (Prompt 21 Sections 15–17, 42).
 *
 * Strictly non-interactive (`aria-hidden="true"`, `cursor: default`) with isolated
 * transform layers:
 *   GlobePosition (divider anchor) -> GlobeEntrance (scale/opacity) -> GlobeParallax (scroll y) -> AnimatedGlobe (SVG)
 */
export function AboutGlobeBadge({
  entranceRef,
  parallaxRef,
  background = aboutConfig.globe.background,
  foreground = aboutConfig.globe.foreground,
  rotationDuration = aboutConfig.globe.rotationDuration,
  rotationDirection = aboutConfig.globe.rotationDirection,
  axialTilt = aboutConfig.globe.axialTilt,
  animated = true,
  paused = false,
  inline = false,
  className,
}: AboutGlobeBadgeProps) {
  const content = (
    <div ref={entranceRef} data-about-globe-entrance="" className="about-globe-entrance">
      <div ref={parallaxRef} data-about-globe-parallax="" className="about-globe-parallax">
        <span
          className="about-globe-sphere"
          style={{ backgroundColor: background, color: foreground }}
        >
          <span className="about-globe-svg-wrap">
            <AnimatedGlobe
              size={aboutConfig.globe.desktopGlobeSize}
              strokeColor={foreground}
              strokeWidth={1.75}
              rotationDuration={rotationDuration}
              rotationDirection={rotationDirection}
              axialTilt={axialTilt}
              animated={animated}
              paused={paused}
            />
          </span>
        </span>
      </div>
    </div>
  );

  if (inline) {
    return (
      <div
        aria-hidden="true"
        data-about-globe-badge="inline"
        className={cn("inline-flex", className)}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      data-about-globe-badge="divider"
      className={cn("about-globe-position", className)}
    >
      {content}
    </div>
  );
}
