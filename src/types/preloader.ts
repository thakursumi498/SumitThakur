export type PreloaderState =
  "idle" | "initializing" | "greetings" | "exiting" | "completed" | "skipped" | "failed";

export type PreloaderPlaybackMode =
  "full" | "greetings-only" | "curve-exit-only" | "reduced-motion-preview";

export interface PreloaderGreeting {
  /** Stable unique identifier for timeline and test targeting */
  id: string;
  /** Visible greeting text rendered beside the decorative bullet */
  text: string;
  /** BCP-47 language tag applied to the visual glyph span */
  lang: string;
  /** Individual display duration in milliseconds */
  durationMs: number;
  /** Optional script-specific fallback font stack (e.g. Devanagari, Gurmukhi, Japanese) */
  fontFallback?: string;
  /** Optional accessibility description (used for diagnostics / metadata, never spammed live) */
  ariaLabel?: string;
}

export interface PreloaderTimings {
  /** Stage 01: initial overlay entrance & first greeting fade-in (ms) */
  initialFadeInMs: number;
  /** Brief subtle settle delay before starting Stage 04 exit (ms) */
  exitLeadDelayMs: number;
  /** Stage 04: SVG curved exit duration on desktop/fine-pointer devices (ms) */
  curvedExitDurationMs: number;
  /** Stage 04: slightly brisker curved exit duration on touch/mobile devices (ms) */
  mobileCurvedExitDurationMs: number;
  /** Maximum age of a navigation when the automatic home intro can start (ms) */
  autoStartWindowMs: number;
  /** Duration of the brief curve-only intro used during initial page loading (ms) */
  quickExitDurationMs: number;
  /** Subtle reduced-motion fade duration when previewing reduced-motion behaviour (ms) */
  reducedMotionFadeMs: number;
  /** Bounded fail-safe timeout guaranteeing the overlay always self-dismisses (ms) */
  failSafeTimeoutMs: number;
}

export interface PreloaderCurveConfig {
  /** SVG viewBox width in normalized units */
  viewBoxWidth: number;
  /** SVG viewBox body height representing 100% of the viewport */
  bodyHeight: number;
  /** Extra viewBox height allocated for the downward quadratic curve belly */
  extraHeight: number;
  /** Control-point depth below bodyHeight on desktop (larger = deeper liquid curve) */
  desktopDepth: number;
  /** Simplified shallower curve depth on mobile/touch viewports */
  mobileDepth: number;
}

export interface PreloaderConfig {
  /** Master toggle allowing the preloader to be disabled cleanly via config */
  enabled: boolean;
  /** Versioned sessionStorage key (no tracking cookies or PII) */
  storageKey: string;
  /** When true, plays once per eligible browser tab session */
  playOncePerSession: boolean;
  /** Scroll lock token registered with src/lib/animations/scroll.ts */
  scrollLockToken: string;
  /** Configurable multilingual greeting sequence */
  greetings: readonly PreloaderGreeting[];
  /** Coordinated stage durations in milliseconds */
  timings: PreloaderTimings;
  /** Responsive normalized SVG curve geometry */
  curve: PreloaderCurveConfig;
  /** Single polite accessibility label (never announces every changing word) */
  accessibleLabel: string;
  /** Keyboard skip button label */
  skipButtonLabel: string;
}

export interface PreloaderRuntimeSnapshot {
  state: PreloaderState;
  mode: PreloaderPlaybackMode;
  isActive: boolean;
  isComplete: boolean;
  hasPlayedInSession: boolean;
  sessionStorageAvailable: boolean;
  playCount: number;
  lastDurationMs: number | null;
  lastError: string | null;
}

export interface PreloaderContextValue extends PreloaderRuntimeSnapshot {
  /** Start or replay the preloader (used by dev preview and initial orchestrator) */
  startPreloader: (mode?: PreloaderPlaybackMode) => void;
  /** Immediately dismiss the preloader cleanly (Escape / Skip / Interruption) */
  skipPreloader: () => void;
  /** Mark sequence completed normally and fire handoff subscribers */
  completePreloader: () => void;
  /** Recover cleanly from any animation or runtime failure */
  failPreloader: (reason?: string) => void;
  /** Clear sessionStorage flag and in-memory played flag (dev preview utility) */
  resetSessionPlayback: () => void;
  /** Subscribe to page entrance handoff (fires immediately if already complete) */
  onPreloaderComplete: (callback: () => void) => () => void;
}
