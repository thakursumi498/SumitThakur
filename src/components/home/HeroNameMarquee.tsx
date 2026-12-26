"use client";

import { Marquee, type MarqueeMetrics } from "@/components/animations/Marquee";
import { homepageHeroConfig } from "@/config/homepage";
import { HERO_LAYER_TOKENS } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { useHeroEntranceState } from "./HeroEntrance";
import { HeroMotionControl } from "./HeroMotionControl";

export interface HeroNameMarqueeProps {
  /** Optional overrides (used by dev Section 30 Hero Motion Playground) */
  speedOverride?: number;
  maxSpeedMultiplierOverride?: number;
  directionOverride?: "left" | "right";
  pausedOverride?: boolean;
  textSizeClassName?: string;
  onMetricsChange?: (metrics: MarqueeMetrics) => void;
  className?: string;
}

/**
 * Layer 04 — Monumental foreground personal name marquee (Prompts 11–12).
 *
 * - Reuses the centralized GSAP `Marquee` engine with dynamic clone measurement across
 *   320px–2560px+, relative loop phase preservation across resize/font-load, smooth
 *   scroll-direction reversal, clamped velocity acceleration (1x -> 2.5x), and automatic
 *   offscreen + hidden-tab pause optimization.
 * - Uses calmer simplified speed (`34px/s`) on mobile/touch profiles and calm desktop
 *   base speed (`48px/s`) with scroll-velocity modulation.
 * - Marks decorative repeating text `aria-hidden="true"` so `HomeHero`'s single semantic
 *   `<h1>` remains the sole screen-reader heading announcement.
 */
export function HeroNameMarquee({
  speedOverride,
  maxSpeedMultiplierOverride,
  directionOverride = "left",
  pausedOverride,
  textSizeClassName,
  onMetricsChange,
  className,
}: HeroNameMarqueeProps) {
  const { marquee } = homepageHeroConfig;
  const {
    isReducedMotion,
    isSimplified,
    isUserPaused,
    isDecorativeMotionPaused,
    toggleUserPaused,
  } = useHeroEntranceState();

  const isPaused = pausedOverride !== undefined ? pausedOverride : isDecorativeMotionPaused;

  const baseSpeed =
    speedOverride ?? (isSimplified ? marquee.mobileSpeedPxPerSec : marquee.baseSpeedPxPerSec);

  return (
    <div
      data-hero-marquee-wrapper=""
      className={cn("relative w-full", HERO_LAYER_TOKENS.marquee, className)}
    >
      <div data-hero-marquee-entrance="" aria-hidden="true" className="w-full">
        {isReducedMotion ? (
          <div className="px-[var(--container-padding)] text-center">
            <span className={cn("hero-marquee-text block", textSizeClassName)}>
              {marquee.displayText}
            </span>
          </div>
        ) : (
          <Marquee
            direction={directionOverride}
            speed={baseSpeed}
            scrollDirectionAware={marquee.scrollDirectionAware}
            returnToBaseDirection={marquee.returnToBaseDirection}
            maxSpeedMultiplier={maxSpeedMultiplierOverride ?? marquee.maxSpeedMultiplier}
            velocitySensitivity={isSimplified ? 0 : marquee.velocitySensitivity}
            directionLerpSec={marquee.directionLerpSec}
            velocityLerpSec={marquee.velocityLerpSec}
            pauseOnHover={false}
            paused={isPaused}
            showControl={false}
            onMetricsChange={onMetricsChange}
          >
            <div className="flex items-baseline">
              <span className={cn("hero-marquee-text pr-7 md:pr-10 lg:pr-14", textSizeClassName)}>
                {marquee.displayText}
              </span>
              <span
                className={cn(
                  "hero-marquee-text pr-7 opacity-90 md:pr-10 lg:pr-14",
                  textSizeClassName
                )}
              >
                {marquee.separator}
              </span>
            </div>
          </Marquee>
        )}
      </div>

      {/* Minimal WCAG 2.1 SC 2.2.2 Pause/Play control pausing ALL decorative hero motion together */}
      {marquee.showPauseControl && !isReducedMotion && pausedOverride === undefined ? (
        <div
          data-hero-marquee-control=""
          className="pointer-events-auto absolute -top-14 right-[max(var(--container-padding),calc((100vw-var(--container-wide))/2+var(--container-padding)))] md:-top-16"
        >
          <HeroMotionControl paused={isUserPaused} onToggle={toggleUserPaused} />
        </div>
      ) : null}
    </div>
  );
}
