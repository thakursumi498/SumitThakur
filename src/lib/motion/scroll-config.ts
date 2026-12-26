import { MOTION_TOKENS } from "@/lib/animations/config";
import type { ScrollChoreographyConfig } from "@/types/motion";

/**
 * Centralized Phase 8.3 Scroll Choreography Configuration (Section 05).
 *
 * Extends existing `MOTION_TOKENS` cleanly so durations, staggers, easing, and
 * scrub damping stay harmonized across the entire portfolio without scattered magic numbers.
 *
 * To disable all Phase 8.3 scroll choreography globally: set `enabled: false`.
 * To disable individual features: toggle `horizontalShowcaseEnabled`, `stickySectionsEnabled`,
 * `caseStudyProgressEnabled`, or `servicesScrollHighlightEnabled`.
 */
export const scrollChoreographyConfig: ScrollChoreographyConfig = {
  enabled: true,
  revealDuration: MOTION_TOKENS.durations.reveal,
  revealDistance: 26,
  staggerDuration: MOTION_TOKENS.staggers.textReveal,
  scrubIntensity: MOTION_TOKENS.scrollTrigger.scrubSmooth,
  parallaxIntensity: MOTION_TOKENS.parallax.standard,
  horizontalShowcaseEnabled: true,
  stickySectionsEnabled: true,
  caseStudyProgressEnabled: true,
  servicesScrollHighlightEnabled: true,
  desktopPinBreakpointPx: 1024,
  tabletBreakpointPx: 768,
  mobileMotionPolicy: "native-scroll",
  reducedMotionPolicy: "static",
};

export const PARALLAX_STRENGTH_PERCENT = {
  subtle: MOTION_TOKENS.parallax.subtle,
  standard: MOTION_TOKENS.parallax.standard,
  cinematic: MOTION_TOKENS.parallax.cinematic,
} as const;
