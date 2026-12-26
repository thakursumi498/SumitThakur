"use client";

import { useRef } from "react";
import { aboutConfig } from "@/config/about";
import { useAboutHeroAnimation } from "@/hooks/useAboutHeroAnimation";
import { cn } from "@/lib/utils";
import { AboutHeroDivider } from "./AboutHeroDivider";
import { AboutHeroHeading } from "./AboutHeroHeading";

export interface AboutHeroProps {
  headingId?: string;
  headingAs?: "h1" | "h3";
  headline?: string;
  eyebrow?: string | null;
  showGlobe?: boolean;
  disableMotion?: boolean;
  disableScrollParallax?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * About Page Hero (Prompt 21 Sections 10–17, 39–40).
 * Natural editorial flow on Pure White `#FFFFFF` with oversized DM Sans heading,
 * animated `scaleX` horizontal hairline divider, and sculptural Electric Blue globe badge.
 */
export function AboutHero({
  headingId = "about-hero-heading",
  headingAs = "h1",
  headline = aboutConfig.headline.text,
  eyebrow = aboutConfig.headline.eyebrow,
  showGlobe = aboutConfig.globe.enabled,
  disableMotion = false,
  disableScrollParallax = false,
  replayKey = 0,
  className,
}: AboutHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const eyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const globeEntranceRef = useRef<HTMLDivElement | null>(null);
  const globeParallaxRef = useRef<HTMLDivElement | null>(null);

  const { isReducedMotion } = useAboutHeroAnimation({
    heroRef,
    headingRef,
    eyebrowRef,
    dividerRef,
    globeEntranceRef,
    globeParallaxRef,
    disabled: disableMotion,
    disableScrollParallax,
    replayKey,
  });

  return (
    <section
      ref={heroRef}
      data-about-hero=""
      data-about-reduced-motion={isReducedMotion ? "true" : "false"}
      aria-labelledby={headingId}
      className={cn("about-hero", className)}
    >
      <div className="about-container">
        <AboutHeroHeading
          headingRef={headingRef}
          eyebrowRef={eyebrowRef}
          headingId={headingId}
          headingAs={headingAs}
          headline={headline}
          eyebrow={eyebrow}
        />

        <AboutHeroDivider
          dividerRef={dividerRef}
          globeEntranceRef={globeEntranceRef}
          globeParallaxRef={globeParallaxRef}
          showGlobe={showGlobe}
          globeAnimated={!isReducedMotion}
        />
      </div>
    </section>
  );
}
