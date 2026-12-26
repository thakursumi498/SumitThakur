export type ResponsiveMotionTier = "large-desktop" | "tablet" | "mobile" | "reduced";

export type MobileMotionPolicy = "native-scroll" | "minimal";

export type ReducedMotionPolicy = "static" | "fade-only";

export type HeadingRevealDirection = "up" | "down" | "left";

export type ParallaxAxis = "vertical" | "horizontal";

export type ParallaxStrength = "subtle" | "standard" | "cinematic";

export interface ScrollChoreographyConfig {
  /** Master kill switch for Phase 8.3 scroll choreography enhancements */
  readonly enabled: boolean;
  /** Default reveal duration in seconds (aligned with MOTION_TOKENS.durations.reveal) */
  readonly revealDuration: number;
  /** Default reveal offset in pixels */
  readonly revealDistance: number;
  /** Default stagger delay between sequential reveal elements in seconds */
  readonly staggerDuration: number;
  /** Default ScrollTrigger scrub smoothing duration in seconds */
  readonly scrubIntensity: number;
  /** Default parallax range percentage (kept subtle for readable media) */
  readonly parallaxIntensity: number;
  /** Toggle desktop vertical-scroll-driven horizontal project showcase pinning */
  readonly horizontalShowcaseEnabled: boolean;
  /** Toggle desktop native CSS sticky editorial sections */
  readonly stickySectionsEnabled: boolean;
  /** Toggle contextual reading progress bar on long-form case study pages */
  readonly caseStudyProgressEnabled: boolean;
  /** Toggle passive scroll-linked row focus highlighting on /services */
  readonly servicesScrollHighlightEnabled: boolean;
  /** Breakpoint in px at or above which full desktop pinned choreography activates */
  readonly desktopPinBreakpointPx: number;
  /** Breakpoint in px separating mobile from tablet layouts */
  readonly tabletBreakpointPx: number;
  /** Mobile motion policy (always preserves native scrolling & swipe gestures) */
  readonly mobileMotionPolicy: MobileMotionPolicy;
  /** Reduced-motion policy honoring prefers-reduced-motion */
  readonly reducedMotionPolicy: ReducedMotionPolicy;
}

export interface ResponsiveMotionPolicy {
  readonly tier: ResponsiveMotionTier;
  readonly enablePinnedHorizontal: boolean;
  readonly enableStickyEditorial: boolean;
  readonly enableParallax: boolean;
  readonly enableTypographySplit: boolean;
  readonly enableScrollHighlight: boolean;
  readonly scrubDuration: number;
  readonly revealDuration: number;
  readonly parallaxMultiplier: number;
}

export interface HorizontalTrackMetrics {
  readonly travelPx: number;
  readonly overflows: boolean;
  readonly canPin: boolean;
}
