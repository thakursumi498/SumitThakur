"use client";

import { useSyncExternalStore } from "react";
import { ANIMATION_CONFIG } from "@/lib/animations/config";
import {
  getServerMotionPreference,
  getUserMotionPreference,
  resolveEffectiveReducedMotion,
  subscribeUserMotionPreference,
} from "@/lib/interactions/motion-preference";
import { useMediaQuery } from "./useMediaQuery";

/**
 * Hydration-safe subscription combining OS `prefers-reduced-motion: reduce` with
 * the optional user motion preference toggle (`"system" | "reduced"`, Phase 8.4 Section 28).
 *
 * Guarantees that OS reduced-motion preferences are ALWAYS respected and never
 * overridden into stronger motion.
 */
export function useReducedMotion(): boolean {
  const systemReduced = useMediaQuery(ANIMATION_CONFIG.mediaQueries.reducedMotion, false);
  const userPref = useSyncExternalStore(
    subscribeUserMotionPreference,
    getUserMotionPreference,
    getServerMotionPreference
  );

  return resolveEffectiveReducedMotion(systemReduced, userPref);
}
