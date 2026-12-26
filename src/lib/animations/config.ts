import { CSS_EASINGS, GSAP_EASINGS } from "./easings";

/**
 * Centralized Motion Design Tokens & Runtime Configuration (Prompts 03–05).
 *
 * Synchronized with CSS custom properties in src/styles/tokens.css.
 * Lenis uses pure interpolation mode (`lerp: 0.1`, omitting `duration`) with
 * `autoRaf: false` so GSAP's ticker acts as the single authoritative RAF loop.
 */
export const MOTION_TOKENS = {
  durations: {
    instant: 0.1,
    fast: 0.18,
    normal: 0.3,
    standard: 0.3,
    medium: 0.45,
    reveal: 0.72,
    slow: 0.7,
    cinematic: 0.95,
    pageTransition: 0.95,
  },
  durationsMs: {
    instant: 100,
    fast: 180,
    normal: 300,
    medium: 450,
    slow: 700,
    cinematic: 950,
    pageTransition: 950,
  },
  easings: GSAP_EASINGS,
  cssEasings: CSS_EASINGS,
  staggers: {
    textReveal: 0.075,
    words: 0.045,
    characters: 0.025,
    navigation: 0.05,
    list: 0.06,
  },
  scrollTrigger: {
    defaultStart: "top 86%",
    defaultEnd: "bottom top",
    once: true,
    scrubSmooth: 0.75,
  },
  hoverScale: {
    media: 1.04,
    preview: 1.02,
    button: 1.03,
  },
  parallax: {
    subtle: 6,
    standard: 10,
    cinematic: 15,
  },
  marquee: {
    defaultSpeedPxPerSec: 48,
    heroSpeedPxPerSec: 48,
    heroMobileSpeedPxPerSec: 34,
    maxSpeedMultiplier: 2.5,
    velocitySensitivity: 1.5,
    directionLerpSec: 0.42,
    velocityLerpSec: 0.36,
    velocityMultiplier: 0.08,
  },
  magnetic: {
    outerStrength: 0.35,
    innerStrength: 0.2,
    maxOffsetPx: 24,
    followDuration: 0.45,
    releaseDuration: 0.75,
  },
  cursor: {
    lerp: 0.18,
    followDuration: 0.28,
    morphDuration: 0.25,
  },
  layers: {
    base: 0,
    decorative: 10,
    preview: 20,
    sticky: 30,
    header: 40,
    floatingNav: 50,
    cursor: 60,
    navOverlay: 70,
    modal: 80,
    pageTransition: 90,
    preloader: 100,
  },
  lenis: {
    /**
     * Interpolation-based smooth scrolling (lenis@1.3.30).
     * Do NOT combine `lerp` and `duration` on the constructor — `lerp: 0.095` gives
     * responsive, natural Dennis-Snellenberg-style deceleration without floatiness,
     * while programmatic scrollTo calls supply explicit duration + easing.
     * `anchors: false` delegates same-page `#hash` handling to our accessible
     * header-offset & focus-aware `scrollToAnchor()` utility.
     */
    lerp: 0.095,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 1,
    anchors: false,
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
    respectReducedMotion: true,
    programmaticDuration: 1.1,
    programmaticEasing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    velocityClampPx: 45,
    velocitySmoothing: 0.18,
    directionThresholdPx: 4,
    idleResetMs: 180,
    defaultHeaderOffsetPx: 88,
  },
  mediaQueries: {
    reducedMotion: "(prefers-reduced-motion: reduce)",
    desktop: "(min-width: 64rem)",
    tablet: "(min-width: 48rem)",
    finePointer: "(hover: hover) and (pointer: fine)",
    coarsePointer: "(pointer: coarse)",
    hover: "(hover: hover)",
  },
} as const;

export const ANIMATION_CONFIG = MOTION_TOKENS;
