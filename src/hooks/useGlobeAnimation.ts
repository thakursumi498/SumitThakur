"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useHeroVisibility } from "@/hooks/useHeroVisibility";
import {
  addTrackedTickerCallback,
  buildAllMeridianPaths,
  computeDampedFactor,
  ensureGsapRegistered,
  GLOBE_MERIDIAN_COUNT,
  GLOBE_VIEW_PITCH_DEG,
} from "@/lib/animations";

export interface UseGlobeAnimationOptions {
  /** Seconds per complete 360° seamless rotation cycle (recommended: 8–14s) */
  rotationDurationSec?: number;
  /** Rotational direction around polar axis */
  rotationDirection?: "clockwise" | "counter-clockwise";
  /** Master toggle for animation (false renders crisp static 3D projection) */
  animated?: boolean;
  /** External pause flag (hero motion pause, page transition, etc.) */
  paused?: boolean;
  /** Optional ref holding subtle hover speed multiplier (e.g. 1.0 resting -> 1.85 hover) */
  speedMultiplierRef?: RefObject<number>;
  /** Number of longitude meridians projected */
  meridianCount?: number;
  /** Subtle viewing pitch in degrees */
  pitchDeg?: number;
}

/**
 * Drives the orthographic 3D SVG wireframe globe on the single authoritative GSAP ticker.
 *
 * - Zero extra `requestAnimationFrame` loops.
 * - Zero React state updates per frame — mutates SVG `<path d="...">` attributes directly.
 * - Automatically pauses when scrolled offscreen, when the browser tab is hidden,
 *   when `paused` is true, or when `prefers-reduced-motion: reduce` is enabled.
 * - Preserves exact rotation phase when paused and resumes seamlessly without jumps.
 */
export function useGlobeAnimation(
  containerRef: RefObject<HTMLElement | null>,
  frontPathsRef: RefObject<(SVGPathElement | null)[]>,
  backPathsRef: RefObject<(SVGPathElement | null)[]>,
  options: UseGlobeAnimationOptions = {}
): { isAnimating: boolean } {
  const {
    rotationDurationSec = 11,
    rotationDirection = "clockwise",
    animated = true,
    paused = false,
    speedMultiplierRef,
    meridianCount = GLOBE_MERIDIAN_COUNT,
    pitchDeg = GLOBE_VIEW_PITCH_DEG,
  } = options;

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { isActive: isVisibleAndActive } = useHeroVisibility(containerRef, "100px 0px");

  const phaseRef = useRef(0.35);
  const smoothedSpeedMultRef = useRef(1);
  const pausedRef = useRef(paused);
  const activeRef = useRef(isVisibleAndActive);
  const durationRef = useRef(rotationDurationSec);
  const directionSignRef = useRef(rotationDirection === "counter-clockwise" ? -1 : 1);

  const shouldAnimate = animated && !isReducedMotion;
  const isSimplified = motionProfile === "simplified";

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    activeRef.current = isVisibleAndActive;
  }, [isVisibleAndActive]);

  useEffect(() => {
    durationRef.current = Math.max(2, rotationDurationSec);
  }, [rotationDurationSec]);

  useEffect(() => {
    directionSignRef.current = rotationDirection === "counter-clockwise" ? -1 : 1;
  }, [rotationDirection]);

  useEffect(() => {
    const paintPhase = (phase: number) => {
      const meridians = buildAllMeridianPaths(phase, meridianCount, pitchDeg);
      const fronts = frontPathsRef.current;
      const backs = backPathsRef.current;

      for (let i = 0; i < meridians.length; i++) {
        const pair = meridians[i];
        const frontEl = fronts[i];
        const backEl = backs[i];
        if (pair && frontEl) {
          frontEl.setAttribute("d", pair.front);
        }
        if (pair && backEl) {
          backEl.setAttribute("d", pair.back);
        }
      }
    };

    if (!shouldAnimate) {
      paintPhase(0.35);
      return;
    }

    ensureGsapRegistered();

    // Mobile/simplified uses a gentle half-rate cadence (every 2nd tick) for extra battery headroom
    let tickCount = 0;

    const removeTicker = addTrackedTickerCallback((_time, deltaTime) => {
      if (!activeRef.current || pausedRef.current) {
        return;
      }

      tickCount += 1;
      if (isSimplified && tickCount % 2 !== 0) {
        return;
      }

      const dtSeconds = Math.min(deltaTime, 50) / 1000;
      const effectiveDt = isSimplified ? dtSeconds * 2 : dtSeconds;

      const targetMult = speedMultiplierRef?.current ?? 1;
      const alpha = computeDampedFactor(effectiveDt, 0.35);
      smoothedSpeedMultRef.current += (targetMult - smoothedSpeedMultRef.current) * alpha;

      const angularVelocity = (Math.PI * 2) / durationRef.current;
      phaseRef.current =
        (phaseRef.current +
          angularVelocity * effectiveDt * smoothedSpeedMultRef.current * directionSignRef.current) %
        (Math.PI * 2);

      paintPhase(phaseRef.current);
    });

    return () => {
      removeTicker();
    };
  }, [
    shouldAnimate,
    isSimplified,
    meridianCount,
    pitchDeg,
    frontPathsRef,
    backPathsRef,
    speedMultiplierRef,
  ]);

  return {
    isAnimating: shouldAnimate && !paused && isVisibleAndActive,
  };
}
