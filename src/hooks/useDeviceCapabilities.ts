"use client";

import { useMemo } from "react";
import { MOTION_TOKENS, type DeviceCapabilities, type MotionProfile } from "@/lib/animations";
import { useMediaQuery } from "./useMediaQuery";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Hydration-safe device capability and motion profile detector.
 *
 * Uses CSS media features (never user-agent sniffing) with deterministic SSR defaults:
 * - FULL MOTION: Fine pointer + hover support + no reduced motion preference.
 * - SIMPLIFIED MOTION: Touch / coarse pointer devices without reduced motion.
 * - REDUCED MOTION: prefers-reduced-motion: reduce active.
 */
export function useDeviceCapabilities(): DeviceCapabilities {
  const isReducedMotion = useReducedMotion();
  const hasFinePointer = useMediaQuery(MOTION_TOKENS.mediaQueries.finePointer, true);
  const hasCoarsePointer = useMediaQuery(MOTION_TOKENS.mediaQueries.coarsePointer, false);
  const canHover = useMediaQuery(MOTION_TOKENS.mediaQueries.hover, true);
  const isTabletUp = useMediaQuery(MOTION_TOKENS.mediaQueries.tablet, true);
  const isDesktop = useMediaQuery(MOTION_TOKENS.mediaQueries.desktop, true);

  return useMemo<DeviceCapabilities>(() => {
    const isTouchDevice = hasCoarsePointer || !canHover;
    const isMobile = !isTabletUp;
    const isTablet = isTabletUp && !isDesktop;

    let motionProfile: MotionProfile = "full";
    if (isReducedMotion) {
      motionProfile = "reduced";
    } else if (isTouchDevice || !hasFinePointer) {
      motionProfile = "simplified";
    }

    return {
      hasFinePointer,
      hasCoarsePointer,
      canHover,
      isTouchDevice,
      isReducedMotion,
      isMobile,
      isTablet,
      isDesktop,
      motionProfile,
    };
  }, [isReducedMotion, hasFinePointer, hasCoarsePointer, canHover, isTabletUp, isDesktop]);
}
