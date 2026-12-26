"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { useHeroVisibility } from "@/hooks/useHeroVisibility";
import { useMarqueeMeasurement } from "@/hooks/useMarqueeMeasurement";
import { useMarqueeVelocity } from "@/hooks/useMarqueeVelocity";
import {
  addTrackedTickerCallback,
  ensureGsapRegistered,
  gsap,
  MOTION_TOKENS,
  preserveRelativeMarqueeOffset,
  wrapMarqueeOffset,
} from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface MarqueeMetrics {
  viewportWidth: number;
  unitWidth: number;
  cloneCount: number;
}

export interface MarqueeProps {
  children: ReactNode;
  direction?: "left" | "right";
  /** Base horizontal travel speed in pixels per second. */
  speed?: number;
  /** Flip drift direction smoothly in response to vertical scroll direction. */
  scrollDirectionAware?: boolean;
  /** Gradually return to resting `direction` once scrolling stops (default: true). */
  returnToBaseDirection?: boolean;
  /** Legacy compatibility scalar; overridden cleanly by `velocitySensitivity` when provided. */
  velocityFactor?: number;
  /** Maximum scroll-velocity multiplier (e.g. `2.5` => up to 2.5x base speed). */
  maxSpeedMultiplier?: number;
  /** Scales normalized scroll velocity [0, 1] into additional boost. */
  velocitySensitivity?: number;
  /** Direction interpolation damping window in seconds (default: 0.42s). */
  directionLerpSec?: number;
  /** Velocity acceleration/deceleration damping window in seconds (default: 0.36s). */
  velocityLerpSec?: number;
  pauseOnHover?: boolean;
  paused?: boolean;
  showControl?: boolean;
  /** Optional observer callback for dev playgrounds inspecting live measurements */
  onMetricsChange?: (metrics: MarqueeMetrics) => void;
  className?: string;
}

/**
 * Production GSAP-driven seamless horizontal marquee engine (upgraded in Prompt 12).
 *
 * Architectural guarantees:
 * - Runs exclusively on GSAP's single authoritative ticker (zero extra RAF loops).
 * - Dynamically computes required visual clone repetitions via `ResizeObserver` + `document.fonts.ready`
 *   so ultra-wide displays (`2560px+`) never exhibit blank gaps or wrap seams.
 * - Preserves relative loop position (`offset / unitWidth`) across resize, zoom, orientation
 *   changes, and web-font load completion — zero visible jumps or resets.
 * - Smoothly damps scroll-direction reversals and clamped scroll-velocity bursts (`1x` -> `2.5x`),
 *   gracefully returning to calm resting speed when scroll stops.
 * - Automatically pauses offscreen AND when `document.hidden` (background tabs), preserving exact position.
 * - Marks all decorative clone tracks `aria-hidden="true"` + `inert` so screen readers and keyboard
 *   navigation never encounter duplicated content.
 * - Freezes cleanly into static centered typography under `prefers-reduced-motion: reduce`.
 */
export function Marquee({
  children,
  direction = "left",
  speed = MOTION_TOKENS.marquee.defaultSpeedPxPerSec,
  scrollDirectionAware = true,
  returnToBaseDirection = true,
  velocityFactor,
  maxSpeedMultiplier = MOTION_TOKENS.marquee.maxSpeedMultiplier,
  velocitySensitivity,
  directionLerpSec = MOTION_TOKENS.marquee.directionLerpSec,
  velocityLerpSec = MOTION_TOKENS.marquee.velocityLerpSec,
  pauseOnHover = true,
  paused: controlledPaused = false,
  showControl = false,
  onMetricsChange,
  className,
}: MarqueeProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const primaryItemRef = useRef<HTMLDivElement | null>(null);
  const clonesContainerRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef(0);
  const hoveredRef = useRef(false);
  const pausedRef = useRef(false);
  const activeRef = useRef(true);
  const speedRef = useRef(speed);

  const [userPaused, setUserPaused] = useState(false);
  const { motionProfile } = useAnimationContext();

  const resolvedVelocitySensitivity =
    velocitySensitivity ??
    (velocityFactor !== undefined
      ? velocityFactor <= 0
        ? 0
        : Math.min(2, velocityFactor * 18)
      : MOTION_TOKENS.marquee.velocitySensitivity);

  const isReducedMotion = motionProfile === "reduced";
  const isEffectivePaused = controlledPaused || userPaused || isReducedMotion;

  const { isActive: isVisibleAndActive } = useHeroVisibility(viewportRef, "120px 0px");

  const handleUnitWidthChange = useCallback((prevWidth: number, nextWidth: number) => {
    offsetRef.current = preserveRelativeMarqueeOffset(offsetRef.current, prevWidth, nextWidth);
    if (trackRef.current) {
      gsap.set(trackRef.current, { x: offsetRef.current });
    }
  }, []);

  const { viewportWidth, unitWidth, cloneCount, unitWidthRef } = useMarqueeMeasurement(
    viewportRef,
    primaryItemRef,
    {
      onUnitWidthChange: handleUnitWidthChange,
      disabled: isReducedMotion,
    }
  );

  const { step: stepVelocity } = useMarqueeVelocity({
    baseDirection: direction,
    scrollDirectionAware,
    returnToBaseDirection,
    maxSpeedMultiplier,
    velocitySensitivity: resolvedVelocitySensitivity,
    directionLerpSec,
    velocityLerpSec,
  });

  const stepVelocityRef = useRef(stepVelocity);

  useEffect(() => {
    stepVelocityRef.current = stepVelocity;
  }, [stepVelocity]);

  useEffect(() => {
    pausedRef.current = isEffectivePaused;
  }, [isEffectivePaused]);

  useEffect(() => {
    activeRef.current = isVisibleAndActive;
  }, [isVisibleAndActive]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    onMetricsChange?.({ viewportWidth, unitWidth, cloneCount });
  }, [viewportWidth, unitWidth, cloneCount, onMetricsChange]);

  // Apply native `inert` across all decorative clones to prevent duplicate focus targets
  useEffect(() => {
    const container = clonesContainerRef.current;
    if (!container) return;
    container.inert = true;
    return () => {
      container.inert = false;
    };
  }, [cloneCount, isReducedMotion]);

  // Single authoritative GSAP ticker loop (zero extra RAF loops, zero layout reads per frame)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || isReducedMotion) {
      offsetRef.current = 0;
      if (track) {
        gsap.set(track, { x: 0, clearProps: "transform" });
      }
      return;
    }

    ensureGsapRegistered();

    const removeTicker = addTrackedTickerCallback((_time, deltaTime) => {
      const currentUnitWidth = unitWidthRef.current;
      if (
        !activeRef.current ||
        pausedRef.current ||
        (pauseOnHover && hoveredRef.current) ||
        currentUnitWidth <= 1
      ) {
        return;
      }

      const dtSeconds = Math.min(deltaTime, 50) / 1000;
      const { direction: smoothDir, multiplier: smoothMultiplier } =
        stepVelocityRef.current(dtSeconds);

      const nextOffset =
        offsetRef.current + smoothDir * speedRef.current * smoothMultiplier * dtSeconds;
      offsetRef.current = wrapMarqueeOffset(nextOffset, currentUnitWidth);

      gsap.set(track, { x: offsetRef.current });
    });

    return () => {
      removeTicker();
    };
  }, [pauseOnHover, isReducedMotion, unitWidthRef]);

  return (
    <div className={cn("marquee-shell w-full", className)}>
      <div
        ref={viewportRef}
        data-gsap-marquee=""
        data-marquee-paused={isEffectivePaused ? "true" : "false"}
        data-marquee-active={isVisibleAndActive ? "true" : "false"}
        onPointerEnter={() => {
          hoveredRef.current = true;
        }}
        onPointerLeave={() => {
          hoveredRef.current = false;
        }}
        className="marquee-viewport w-full overflow-x-clip select-none"
      >
        <div
          ref={trackRef}
          className={cn(
            "marquee-track flex items-center",
            isReducedMotion ? "w-full justify-center" : "w-max"
          )}
        >
          <div
            ref={primaryItemRef}
            className={cn(
              "marquee-unit flex items-center",
              isReducedMotion
                ? "w-full max-w-full min-w-0 flex-wrap justify-center gap-y-2 [&_span]:whitespace-normal [&>*]:max-w-full [&>*]:flex-wrap [&>*]:justify-center"
                : "shrink-0"
            )}
          >
            {children}
          </div>

          {!isReducedMotion ? (
            <div ref={clonesContainerRef} aria-hidden="true" className="flex shrink-0 items-center">
              {Array.from({ length: cloneCount }, (_, idx) => (
                <div key={idx} className="marquee-unit flex shrink-0 items-center">
                  {children}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {showControl && !isReducedMotion ? (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setUserPaused((prev) => !prev)}
            aria-pressed={userPaused}
            className="type-meta transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-2 border border-[var(--color-border)] px-4 py-2 text-[var(--color-text-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)]"
          >
            {userPaused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            )}
            <span>{userPaused ? "Resume marquee" : "Pause marquee"}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
