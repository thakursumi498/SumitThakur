import type { HeroParallaxIntensity } from "@/config/homepage";

/**
 * Centralized Homepage Hero motion constants & deterministic stacking layer contract (Prompts 11–12).
 * Keeps z-index usage strictly aligned with `src/styles/tokens.css` (zero arbitrary values).
 */
export const HERO_MOTION_CONFIG = {
  entrance: {
    /** Total overlapping entrance choreography window (~1.15s) */
    portraitDurationSec: 1.05,
    portraitOffsetY: 34,
    portraitInitialScale: 1.04,
    designationDurationSec: 0.84,
    designationStaggerSec: 0.085,
    arrowDurationSec: 0.54,
    locationDurationSec: 0.78,
    marqueeDurationSec: 0.94,
    marqueeOffsetY: 42,
    /** Bounded fail-safe ceiling guaranteeing hero never stays visually offset */
    failSafeMs: 1800,
  },
  scrollParallax: {
    /**
     * Upward scroll-out parallax presets (% of portrait vessel height).
     * Negative values glide the portrait subtly upward as the visitor scrolls down,
     * backed by `.hero-portrait-vessel` bottom bleed so zero blank edge gap ever appears.
     */
    desktopPortraitYPercentByIntensity: {
      none: 0,
      subtle: -4.5,
      standard: -7.5,
      cinematic: -10,
    } satisfies Record<HeroParallaxIntensity, number>,
    tabletPortraitYPercentByIntensity: {
      none: 0,
      subtle: -2.5,
      standard: -4,
      cinematic: -5.5,
    } satisfies Record<HeroParallaxIntensity, number>,
    /** Gentle upward exit travel for floating designation & location meta on desktop */
    desktopMetaOffsetY: -36,
    /** Subtle opposing vertical drift on foreground marquee layer during scroll-out */
    desktopMarqueeOffsetY: -18,
  },
} as const;

export const HERO_LAYER_TOKENS = {
  background: "z-[var(--z-base)]",
  portrait: "z-[var(--z-decorative)]",
  marquee: "z-[var(--z-preview)]",
  foregroundMeta: "z-[var(--z-sticky)]",
} as const;
