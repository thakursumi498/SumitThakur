/**
 * Centralized GSAP and CSS easing presets.
 * Disciplined editorial curves — deliberately avoids cartoonish bounces on content reveals.
 */
export const GSAP_EASINGS = {
  standard: "power2.out",
  entrance: "power3.out",
  editorial: "power4.out",
  cinematic: "expo.out",
  exit: "power3.in",
  smoothInOut: "power3.inOut",
  pageTransition: "power4.inOut",
  /** Critically damped soft magnetic settle (avoids cartoonish elastic bounce on production CTAs) */
  magnetic: "expo.out",
  linear: "none",
} as const;

export const CSS_EASINGS = {
  standard: "cubic-bezier(0.22, 1, 0.36, 1)",
  entrance: "cubic-bezier(0.16, 1, 0.3, 1)",
  editorial: "cubic-bezier(0.2, 0.9, 0.2, 1)",
  cinematic: "cubic-bezier(0.19, 1, 0.22, 1)",
  exit: "cubic-bezier(0.55, 0, 1, 0.45)",
  smoothInOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  pageTransition: "cubic-bezier(0.76, 0, 0.24, 1)",
  magnetic: "cubic-bezier(0.22, 1, 0.36, 1)",
} as const;

export type GsapEasingName = keyof typeof GSAP_EASINGS;
export type CssEasingName = keyof typeof CSS_EASINGS;
