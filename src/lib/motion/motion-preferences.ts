import type {
  ResponsiveMotionPolicy,
  ResponsiveMotionTier,
  ScrollChoreographyConfig,
} from "@/types/motion";
import { scrollChoreographyConfig } from "./scroll-config";

export interface MotionPreferenceSignals {
  readonly viewportWidth: number;
  readonly isReducedMotion: boolean;
  readonly isTouchPrimary: boolean;
  readonly canHover?: boolean;
}

/**
 * Classifies the active responsive motion tier cleanly from reduced-motion,
 * pointer capability, and viewport width (Phase 8.3 Section 27).
 */
export function resolveResponsiveMotionTier(
  signals: MotionPreferenceSignals,
  config: ScrollChoreographyConfig = scrollChoreographyConfig
): ResponsiveMotionTier {
  if (!config.enabled || signals.isReducedMotion) {
    return "reduced";
  }

  const width = Number.isFinite(signals.viewportWidth) ? signals.viewportWidth : 0;

  if (width >= config.desktopPinBreakpointPx && !signals.isTouchPrimary) {
    return "large-desktop";
  }

  if (width >= config.tabletBreakpointPx) {
    return "tablet";
  }

  return "mobile";
}

/**
 * Produces deterministic choreography capabilities for each responsive tier:
 * - `large-desktop`: Full selected choreography (pinned horizontal showcase, sticky editorial, subtle parallax).
 * - `tablet`: Native horizontal swipe gallery (no desktop pinning trap), moderate sticky/parallax.
 * - `mobile`: Native scrolling, swipeable cards, lightweight reveals, zero pinning.
 * - `reduced`: Static immediate visibility, zero pinning, zero parallax, zero split text motion.
 */
export function resolveResponsiveMotionPolicy(
  signals: MotionPreferenceSignals,
  config: ScrollChoreographyConfig = scrollChoreographyConfig
): ResponsiveMotionPolicy {
  const tier = resolveResponsiveMotionTier(signals, config);

  if (tier === "reduced") {
    return {
      tier,
      enablePinnedHorizontal: false,
      enableStickyEditorial: false,
      enableParallax: false,
      enableTypographySplit: false,
      enableScrollHighlight: false,
      scrubDuration: 0,
      revealDuration: 0,
      parallaxMultiplier: 0,
    };
  }

  if (tier === "mobile") {
    return {
      tier,
      enablePinnedHorizontal: false,
      enableStickyEditorial: false,
      enableParallax: false,
      enableTypographySplit: config.mobileMotionPolicy !== "minimal",
      enableScrollHighlight: false,
      scrubDuration: 0,
      revealDuration: Math.min(config.revealDuration, 0.52),
      parallaxMultiplier: 0,
    };
  }

  if (tier === "tablet") {
    return {
      tier,
      enablePinnedHorizontal: false,
      enableStickyEditorial: config.stickySectionsEnabled && !signals.isTouchPrimary,
      enableParallax: !signals.isTouchPrimary,
      enableTypographySplit: true,
      enableScrollHighlight: config.servicesScrollHighlightEnabled,
      scrubDuration: Math.min(config.scrubIntensity, 0.55),
      revealDuration: Math.min(config.revealDuration, 0.65),
      parallaxMultiplier: signals.isTouchPrimary ? 0 : 0.55,
    };
  }

  return {
    tier,
    enablePinnedHorizontal: config.horizontalShowcaseEnabled,
    enableStickyEditorial: config.stickySectionsEnabled,
    enableParallax: true,
    enableTypographySplit: true,
    enableScrollHighlight: config.servicesScrollHighlightEnabled,
    scrubDuration: config.scrubIntensity,
    revealDuration: config.revealDuration,
    parallaxMultiplier: 1,
  };
}
