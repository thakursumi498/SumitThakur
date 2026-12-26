"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  computeDampedFactor,
  computeTargetVelocityMultiplier,
  getScrollSnapshot,
  MOTION_TOKENS,
  subscribeScrollSnapshot,
} from "@/lib/animations";

export interface UseMarqueeVelocityOptions {
  baseDirection?: "left" | "right";
  scrollDirectionAware?: boolean;
  /** When true, smoothly returns to `baseDirection` after scrolling settles idle */
  returnToBaseDirection?: boolean;
  maxSpeedMultiplier?: number;
  velocitySensitivity?: number;
  directionLerpSec?: number;
  velocityLerpSec?: number;
}

export interface MarqueeVelocityState {
  /** Current smoothed directional sign (`-1` = left, `+1` = right) */
  direction: number;
  /** Current smoothed velocity multiplier (`[1, maxSpeedMultiplier]`) */
  multiplier: number;
  /** Last observed scroll direction (`"up" | "down" | "idle"`) */
  scrollDirection: "up" | "down" | "idle";
  /** Latest clamped normalized scroll velocity `[0, 1]` */
  normalizedVelocity: number;
}

export interface UseMarqueeVelocityResult {
  stateRef: RefObject<MarqueeVelocityState>;
  /** Advances exponential damping cleanly inside the single GSAP ticker frame (zero React renders) */
  step: (dtSeconds: number) => MarqueeVelocityState;
  reset: () => void;
}

/**
 * Ref-first, zero-re-render marquee scroll-direction and velocity engine (Prompt 12 Sections 6–8).
 * Integrates directly with the authoritative scroll store and smoothly damps direction reversals
 * and clamped velocity bursts (`1x` idle -> `~1.25–1.8x` normal -> up to `2.5x` max).
 */
export function useMarqueeVelocity(
  options: UseMarqueeVelocityOptions = {}
): UseMarqueeVelocityResult {
  const { motionProfile } = useAnimationContext();
  const baseSign = options.baseDirection === "right" ? 1 : -1;
  const scrollDirectionAware = options.scrollDirectionAware ?? true;
  const returnToBaseDirection = options.returnToBaseDirection ?? true;
  const maxSpeedMultiplier = options.maxSpeedMultiplier ?? MOTION_TOKENS.marquee.maxSpeedMultiplier;
  const velocitySensitivity =
    options.velocitySensitivity ?? MOTION_TOKENS.marquee.velocitySensitivity;
  const directionLerpSec = options.directionLerpSec ?? MOTION_TOKENS.marquee.directionLerpSec;
  const velocityLerpSec = options.velocityLerpSec ?? MOTION_TOKENS.marquee.velocityLerpSec;

  const isVelocityDisabled = motionProfile !== "full";

  const targetDirRef = useRef(baseSign);
  const targetMultiplierRef = useRef(1);
  const stateRef = useRef<MarqueeVelocityState>({
    direction: baseSign,
    multiplier: 1,
    scrollDirection: "idle",
    normalizedVelocity: 0,
  });

  useEffect(() => {
    targetDirRef.current = baseSign;
    stateRef.current.direction = baseSign;
  }, [baseSign]);

  useEffect(() => {
    if (motionProfile === "reduced") {
      targetDirRef.current = baseSign;
      targetMultiplierRef.current = 1;
      stateRef.current = {
        direction: baseSign,
        multiplier: 1,
        scrollDirection: "idle",
        normalizedVelocity: 0,
      };
      return;
    }

    return subscribeScrollSnapshot((snap) => {
      stateRef.current.scrollDirection = snap.direction;
      stateRef.current.normalizedVelocity = Math.abs(snap.normalizedVelocity);

      if (scrollDirectionAware) {
        if (snap.direction === "down") {
          targetDirRef.current = baseSign;
        } else if (snap.direction === "up") {
          targetDirRef.current = -baseSign;
        } else if (returnToBaseDirection) {
          targetDirRef.current = baseSign;
        }
      } else {
        targetDirRef.current = baseSign;
      }

      targetMultiplierRef.current = computeTargetVelocityMultiplier(snap.normalizedVelocity, {
        maxSpeedMultiplier,
        velocitySensitivity,
        disabled: isVelocityDisabled,
      });
    });
  }, [
    baseSign,
    scrollDirectionAware,
    returnToBaseDirection,
    maxSpeedMultiplier,
    velocitySensitivity,
    isVelocityDisabled,
    motionProfile,
  ]);

  const stepRef = useRef((dtSeconds: number): MarqueeVelocityState => {
    const snap = getScrollSnapshot();
    const current = stateRef.current;

    if (motionProfile === "reduced") {
      current.direction = baseSign;
      current.multiplier = 1;
      return current;
    }

    // Keep idle return responsive even if scroll event already settled
    if (!snap.isScrolling && snap.direction === "idle") {
      targetMultiplierRef.current = 1;
      if (returnToBaseDirection) {
        targetDirRef.current = baseSign;
      }
    }

    const dirAlpha = computeDampedFactor(dtSeconds, directionLerpSec);
    const velAlpha = computeDampedFactor(dtSeconds, velocityLerpSec);

    current.direction += (targetDirRef.current - current.direction) * dirAlpha;
    current.multiplier += (targetMultiplierRef.current - current.multiplier) * velAlpha;

    return current;
  });

  useEffect(() => {
    stepRef.current = (dtSeconds: number): MarqueeVelocityState => {
      const snap = getScrollSnapshot();
      const current = stateRef.current;

      if (motionProfile === "reduced") {
        current.direction = baseSign;
        current.multiplier = 1;
        return current;
      }

      if (!snap.isScrolling && snap.direction === "idle") {
        targetMultiplierRef.current = 1;
        if (returnToBaseDirection) {
          targetDirRef.current = baseSign;
        }
      }

      const dirAlpha = computeDampedFactor(dtSeconds, directionLerpSec);
      const velAlpha = computeDampedFactor(dtSeconds, velocityLerpSec);

      current.direction += (targetDirRef.current - current.direction) * dirAlpha;
      current.multiplier += (targetMultiplierRef.current - current.multiplier) * velAlpha;

      return current;
    };
  }, [baseSign, returnToBaseDirection, directionLerpSec, velocityLerpSec, motionProfile]);

  const resetRef = useRef(() => {
    targetDirRef.current = baseSign;
    targetMultiplierRef.current = 1;
    stateRef.current.direction = baseSign;
    stateRef.current.multiplier = 1;
  });

  return {
    stateRef,
    step: (dtSeconds: number) => stepRef.current(dtSeconds),
    reset: () => resetRef.current(),
  };
}
