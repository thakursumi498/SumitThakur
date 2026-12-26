import { INTERACTION_CONFIG, MAGNETIC_PRESETS } from "@/config/interactions";
import { CSS_EASINGS, GSAP_EASINGS } from "@/lib/animations/easings";

/**
 * Centralized Phase 8.4 Microinteraction Design System Configuration (Section 03).
 *
 * Unifies button press/hover timing, icon motion, underline speeds, focus rings,
 * magnetic intensity caps, and toast lifetimes — keeping every ordinary click crisp
 * and fast rather than sluggish.
 */
export const microinteractionConfig = {
  timing: {
    hoverDurationSec: 0.24,
    pressDurationSec: 0.12,
    underlineDurationSec: 0.34,
    arrowSwapDurationSec: 0.3,
    accordionRotateDurationSec: 0.28,
    toastEnterDurationMs: 220,
    toastTimeoutMs: 3600,
  },
  scale: {
    pressScale: 0.975,
    cardImageHoverScale: 1.035,
  },
  icon: {
    diagonalTravelPx: 3.5,
    downIntentTravelPx: 3,
    accordionOpenRotationDeg: 45,
  },
  focus: {
    outlineWidthPx: 2,
    outlineOffsetPx: 3,
  },
  magnetic: {
    presets: MAGNETIC_PRESETS,
    /** Ordinary form buttons stay grounded; signature CTAs use standard/strong presets */
    formControlMagnetic: false,
  },
  easing: {
    standardCss: CSS_EASINGS.standard,
    editorialCss: CSS_EASINGS.pageTransition,
    standardGsap: GSAP_EASINGS.standard,
    entranceGsap: GSAP_EASINGS.entrance,
  },
  cursor: INTERACTION_CONFIG.cursor,
  reducedMotionBehavior: {
    disableMagnetic: true,
    disableArrowSwap: true,
    disableUnderlineSweep: true,
    disableEasterEggs: true,
    disableCustomCursor: true,
    toastInstantTransition: true,
  },
} as const;
