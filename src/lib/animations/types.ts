import type { PreloaderState } from "@/types/preloader";

export type MotionProfile = "full" | "simplified" | "reduced";

export type ScrollDirection = "up" | "down" | "idle";

export type RevealVariant =
  "fade" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "scale" | "mask";

export type ScrollRevealPresetName =
  | "subtle-text"
  | "editorial-heading"
  | "masked-image"
  | "staggered-list"
  | "alternating-content"
  | "metadata"
  | "footer-entrance"
  | "section-divider";

export type ParallaxIntensity = "subtle" | "standard" | "cinematic";

export type SplitTextMode = "lines" | "words" | "chars";

export interface DeviceCapabilities {
  hasFinePointer: boolean;
  hasCoarsePointer: boolean;
  canHover: boolean;
  isTouchDevice: boolean;
  isReducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  motionProfile: MotionProfile;
}

export interface ScrollSnapshot {
  /** Current rendered vertical scroll position in pixels */
  scrollY: number;
  /** Target scroll position Lenis is interpolating toward (equals scrollY in native mode) */
  targetScroll: number;
  /** Maximum scrollable vertical offset (scrollHeight - viewportHeight) */
  limit: number;
  /** Normalized scroll progress in [0, 1] */
  progress: number;
  /** Raw instantaneous scroll velocity */
  velocity: number;
  /** Exponentially smoothed scroll velocity (zeroed under reduced motion) */
  smoothedVelocity: number;
  /** Clamped normalized velocity in [-1, 1] safe for decorative typography/motion */
  normalizedVelocity: number;
  /** Threshold-filtered scroll direction */
  direction: ScrollDirection;
  /** True while actively scrolling (smooth or native) */
  isScrolling: boolean;
  /** True when the global Lenis smooth-scroll engine is active */
  isSmooth: boolean;
  /** True when one or more scroll-lock tokens are active */
  isLocked: boolean;
  /** Current device motion profile */
  motionProfile: MotionProfile;
}

export interface ProgrammaticScrollOptions {
  offset?: number;
  immediate?: boolean;
  duration?: number;
  easing?: (t: number) => number;
  /** When true, prevents user wheel/touch from interrupting the scroll (default: false — yields to user) */
  lock?: boolean;
  /** Scroll even when Lenis is stopped */
  force?: boolean;
  onStart?: () => void;
  onComplete?: () => void;
  onInterrupt?: () => void;
}

export interface ScrollAnchorOptions extends ProgrammaticScrollOptions {
  /** Whether to push/update window.location.hash (default: true) */
  updateHash?: boolean;
  /** Whether to move accessible focus to the destination section (default: true) */
  focusTarget?: boolean;
  /** Override automatic responsive header offset in pixels (negative shifts target lower) */
  headerOffset?: number;
}

export interface ScrollLockOptions {
  /** Keep lock active across App Router pathname changes (used by preloader & page transitions) */
  persistAcrossRouteChange?: boolean;
}

export interface RouteScrollResolveOptions {
  isPopState?: boolean;
  savedY?: number;
  hash?: string;
  immediate?: boolean;
}

export interface AnimationContextValue {
  isReady: boolean;
  motionProfile: MotionProfile;
  capabilities: DeviceCapabilities;
  isReducedMotion: boolean;
  smoothScrollEnabled: boolean;
  isScrollLocked: boolean;
  activeScrollLockCount: number;
  preloaderState: PreloaderState;
  isPreloaderComplete: boolean;
  refreshAnimations: () => void;
}

export interface AnimationDiagnostics {
  gsapVersion: string;
  isGsapRegistered: boolean;
  scrollTriggerCount: number;
  lenisActiveCount: number;
  activeScrollLocks: readonly string[];
  tickerListenersCount: number;
}
