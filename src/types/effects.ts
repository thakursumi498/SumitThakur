import type { ThreeQualityTier } from "./three";

export type ImageEffectVariant = "none" | "liquid" | "liquid-chromatic" | "editorial-scale";

export type ImageEffectQualityMode = "auto" | ThreeQualityTier;

export type ImageEffectMobilePolicy = "fallback" | "css-only";

export type ImageEffectFallbackBehavior = "standard-image" | "css-hover";

export type ImageEffectSurface =
  "hoverPreview" | "workGridCards" | "nextProject" | "caseStudyReveals";

export type PreviewLifecycleState = "idle" | "entering" | "active" | "switching" | "leaving";

export type PreviewLifecycleEvent =
  "enter" | "entered" | "switch" | "switched" | "leave" | "left" | "reset";

export interface ImageEffectsSurfaceFlags {
  readonly hoverPreview: boolean;
  readonly workGridCards: boolean;
  readonly nextProject: boolean;
  readonly caseStudyReveals: boolean;
}

export interface ImageEffectsConfig {
  /** Global master switch to disable all enhanced image shaders cleanly in one line */
  readonly enabled: boolean;
  /** Default shader interaction variant for WebGL-enhanced surfaces */
  readonly effectVariant: ImageEffectVariant;
  /** Preview / hover entrance duration in seconds */
  readonly hoverDuration: number;
  /** Preview / hover exit duration in seconds */
  readonly exitDuration: number;
  /** Image-to-image shader transition duration in seconds */
  readonly transitionDuration: number;
  /** Base fluid UV displacement amplitude (kept subtle to preserve UI screenshot readability) */
  readonly distortionIntensity: number;
  /** Pointer tracking responsiveness multiplier (0.2 - 1.5) */
  readonly pointerSensitivity: number;
  /** Pointer velocity displacement amplitude */
  readonly velocityIntensity: number;
  /** Transient RGB chromatic split amplitude (0 at rest; never applied to text/UI chrome) */
  readonly rgbIntensity: number;
  /** Subtle scale applied on hover frames when WebGL or CSS fallback activates */
  readonly previewScale: number;
  /** Optional offset applied to floating previews relative to pointer */
  readonly previewOffset: {
    readonly x: number;
    readonly y: number;
  };
  /** Quality policy ("auto" reuses Phase 8.1 device capability detection) */
  readonly qualityMode: ImageEffectQualityMode;
  /** Touch / coarse-pointer mobile policy */
  readonly mobilePolicy: ImageEffectMobilePolicy;
  /** Bounded LRU cache entry ceiling for WebGL shader textures */
  readonly textureCacheLimit: number;
  /** Safe UV edge clamp margin preventing edge stretch or black bands */
  readonly edgeMargin: number;
  /** Maximum active DPR for image shader canvases (keeps VRAM & fill-rate crisp and low) */
  readonly maxDpr: number;
  /** Individual surface kill switches */
  readonly surfaces: ImageEffectsSurfaceFlags;
}

export interface ResolvedImageEffectPolicy {
  readonly useWebGL: boolean;
  readonly qualityTier: ThreeQualityTier;
  readonly allowChromatic: boolean;
  readonly dprCap: number;
  readonly distortionScale: number;
}

export interface PointerVelocitySnapshot {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly speed: number;
  readonly hover: number;
  readonly isSettled: boolean;
}

export interface CoverUvTransform {
  readonly scaleX: number;
  readonly scaleY: number;
  readonly offsetX: number;
  readonly offsetY: number;
}
