import { MOTION_TOKENS } from "./config";
import type {
  MotionProfile,
  ParallaxIntensity,
  RevealVariant,
  ScrollRevealPresetName,
} from "./types";

export interface RevealPresetVars {
  from: gsap.TweenVars;
  to: gsap.TweenVars;
}

export interface ScrollRevealPresetSpec {
  id: ScrollRevealPresetName;
  label: string;
  start: string;
  duration: number;
  mobileDuration: number;
  ease: string;
  stagger: number;
  mobileStagger: number;
  distance: number;
  mobileDistance: number;
  from: gsap.TweenVars;
  mobileFrom: gsap.TweenVars;
  to: gsap.TweenVars;
  reducedMotionBehavior: string;
}

/**
 * Eight standardized editorial scroll-reveal presets (Prompt 07 Section 13).
 * Consumed directly by `Reveal`, `StaggerReveal`, and future page compositions
 * without creating duplicate animation engines.
 */
export const SCROLL_REVEAL_PRESETS: Record<ScrollRevealPresetName, ScrollRevealPresetSpec> = {
  "subtle-text": {
    id: "subtle-text",
    label: "Subtle Text Reveal",
    start: "top 88%",
    duration: 0.65,
    mobileDuration: 0.45,
    ease: MOTION_TOKENS.easings.entrance,
    stagger: 0.05,
    mobileStagger: 0.035,
    distance: 22,
    mobileDistance: 12,
    from: { opacity: 0, y: 22 },
    mobileFrom: { opacity: 0, y: 12 },
    to: { opacity: 1, y: 0, clearProps: "transform,opacity" },
    reducedMotionBehavior: "Immediate static visibility at opacity 1 and natural flow position",
  },
  "editorial-heading": {
    id: "editorial-heading",
    label: "Large Editorial Heading Reveal",
    start: "top 85%",
    duration: 0.85,
    mobileDuration: 0.55,
    ease: MOTION_TOKENS.easings.cinematic,
    stagger: 0.075,
    mobileStagger: 0.045,
    distance: 42,
    mobileDistance: 20,
    from: { opacity: 0, y: 42 },
    mobileFrom: { opacity: 0, y: 20 },
    to: { opacity: 1, y: 0, clearProps: "transform,opacity" },
    reducedMotionBehavior: "Immediate static visibility without vertical displacement",
  },
  "masked-image": {
    id: "masked-image",
    label: "Masked Image Entrance",
    start: "top 86%",
    duration: 0.9,
    mobileDuration: 0.6,
    ease: MOTION_TOKENS.easings.editorial,
    stagger: 0,
    mobileStagger: 0,
    distance: 0,
    mobileDistance: 0,
    from: { clipPath: "inset(100% 0% 0% 0%)", scale: 1.06 },
    mobileFrom: { clipPath: "inset(100% 0% 0% 0%)", scale: 1.02 },
    to: { clipPath: "inset(0% 0% 0% 0%)", scale: 1, clearProps: "transform,clipPath" },
    reducedMotionBehavior: "Immediate unmasked image visibility at scale 1",
  },
  "staggered-list": {
    id: "staggered-list",
    label: "Staggered Project List",
    start: "top 86%",
    duration: 0.68,
    mobileDuration: 0.45,
    ease: MOTION_TOKENS.easings.entrance,
    stagger: 0.065,
    mobileStagger: 0.04,
    distance: 28,
    mobileDistance: 14,
    from: { opacity: 0, y: 28 },
    mobileFrom: { opacity: 0, y: 14 },
    to: { opacity: 1, y: 0, clearProps: "transform,opacity" },
    reducedMotionBehavior: "All rows immediately visible and interactive",
  },
  "alternating-content": {
    id: "alternating-content",
    label: "Alternating Content Reveal",
    start: "top 84%",
    duration: 0.78,
    mobileDuration: 0.5,
    ease: MOTION_TOKENS.easings.entrance,
    stagger: 0.09,
    mobileStagger: 0.05,
    distance: 36,
    mobileDistance: 18,
    from: { opacity: 0, y: 36 },
    mobileFrom: { opacity: 0, y: 18 },
    to: { opacity: 1, y: 0, clearProps: "transform,opacity" },
    reducedMotionBehavior: "Immediate visible layout without offset",
  },
  metadata: {
    id: "metadata",
    label: "Metadata Reveal",
    start: "top 90%",
    duration: 0.55,
    mobileDuration: 0.38,
    ease: MOTION_TOKENS.easings.standard,
    stagger: 0.045,
    mobileStagger: 0.03,
    distance: 16,
    mobileDistance: 10,
    from: { opacity: 0, y: 16 },
    mobileFrom: { opacity: 0, y: 10 },
    to: { opacity: 1, y: 0, clearProps: "transform,opacity" },
    reducedMotionBehavior: "Immediate legible metadata display",
  },
  "footer-entrance": {
    id: "footer-entrance",
    label: "Footer Entrance",
    start: "top 92%",
    duration: 0.85,
    mobileDuration: 0.5,
    ease: MOTION_TOKENS.easings.entrance,
    stagger: 0.08,
    mobileStagger: 0.04,
    distance: 48,
    mobileDistance: 20,
    from: { opacity: 0, y: 48 },
    mobileFrom: { opacity: 0, y: 20 },
    to: { opacity: 1, y: 0, clearProps: "transform,opacity" },
    reducedMotionBehavior: "Static grounded footer in standard document flow",
  },
  "section-divider": {
    id: "section-divider",
    label: "Section Divider Reveal",
    start: "top 90%",
    duration: 0.8,
    mobileDuration: 0.5,
    ease: MOTION_TOKENS.easings.smoothInOut,
    stagger: 0,
    mobileStagger: 0,
    distance: 0,
    mobileDistance: 0,
    from: { scaleX: 0, transformOrigin: "left center" },
    mobileFrom: { scaleX: 0, transformOrigin: "left center" },
    to: { scaleX: 1, clearProps: "transform" },
    reducedMotionBehavior: "Immediate full-width divider line at scaleX 1",
  },
};

export function resolveScrollRevealPreset(
  presetName: ScrollRevealPresetName,
  motionProfile: MotionProfile,
  overrides?: {
    duration?: number;
    delay?: number;
    ease?: string;
    start?: string;
    stagger?: number;
  }
) {
  const spec = SCROLL_REVEAL_PRESETS[presetName];
  const isSimplified = motionProfile === "simplified";

  const duration = overrides?.duration ?? (isSimplified ? spec.mobileDuration : spec.duration);
  const ease = overrides?.ease ?? spec.ease;
  const start = overrides?.start ?? spec.start;
  const stagger = overrides?.stagger ?? (isSimplified ? spec.mobileStagger : spec.stagger);
  const from = isSimplified ? spec.mobileFrom : spec.from;
  const to: gsap.TweenVars = {
    ...spec.to,
    duration,
    delay: overrides?.delay ?? 0,
    ease,
  };

  return { spec, from, to, start, stagger, duration, ease };
}

export function getRevealPreset(
  variant: RevealVariant,
  options?: {
    distance?: number;
    duration?: number;
    delay?: number;
    ease?: string;
  }
): RevealPresetVars {
  const distance = options?.distance ?? 36;
  const duration = options?.duration ?? MOTION_TOKENS.durations.reveal;
  const delay = options?.delay ?? 0;
  const ease = options?.ease ?? MOTION_TOKENS.easings.entrance;

  const baseTo: gsap.TweenVars = {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    duration,
    delay,
    ease,
    clearProps: "transform,opacity,clipPath",
  };

  switch (variant) {
    case "fade":
      return {
        from: { opacity: 0 },
        to: { opacity: 1, duration, delay, ease, clearProps: "opacity" },
      };
    case "slide-up":
      return {
        from: { opacity: 0, y: distance },
        to: baseTo,
      };
    case "slide-down":
      return {
        from: { opacity: 0, y: -distance },
        to: baseTo,
      };
    case "slide-left":
      return {
        from: { opacity: 0, x: distance },
        to: baseTo,
      };
    case "slide-right":
      return {
        from: { opacity: 0, x: -distance },
        to: baseTo,
      };
    case "scale":
      return {
        from: { opacity: 0, scale: 0.94 },
        to: baseTo,
      };
    case "mask":
      return {
        from: {
          opacity: 1,
          y: distance * 0.65,
          clipPath: "inset(0% 0% 100% 0%)",
        },
        to: {
          ...baseTo,
          clipPath: "inset(0% 0% 0% 0%)",
        },
      };
  }
}

export function getParallaxRangePercent(intensity: ParallaxIntensity): number {
  return MOTION_TOKENS.parallax[intensity];
}
