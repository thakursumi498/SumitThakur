import { featureFlags } from "@/lib/interactions/feature-flags";
import { selectInitialQualityTier } from "@/lib/three/capability";
import type {
  ImageEffectQualityMode,
  ImageEffectsConfig,
  ImageEffectSurface,
  ImageEffectVariant,
  PreviewLifecycleEvent,
  PreviewLifecycleState,
  ResolvedImageEffectPolicy,
  ThreeDeviceSignals,
} from "@/types";

/**
 * Centralized Phase 8.2 Image Effects & Shader Configuration (Section 25).
 *
 * Conservative defaults preserve UI screenshot legibility across StaffSphere,
 * Property25, Relay, Portmic, AI Voice Agent, and Oops We Did It while adding
 * tactile fluid craft on fine-pointer WebGL-capable desktop displays.
 *
 * To disable all shader effects globally: set `enabled: false`.
 * To disable one surface individually: flip its flag inside `surfaces`.
 */
export const imageEffectsConfig: ImageEffectsConfig = {
  enabled: featureFlags.webglEnabled,
  effectVariant: "liquid-chromatic",
  hoverDuration: 0.34,
  exitDuration: 0.28,
  transitionDuration: 0.52,
  distortionIntensity: 0.018,
  pointerSensitivity: 0.85,
  velocityIntensity: 0.014,
  rgbIntensity: 0.0026,
  previewScale: 1.03,
  previewOffset: {
    x: 0,
    y: 0,
  },
  qualityMode: "auto",
  mobilePolicy: "fallback",
  textureCacheLimit: 10,
  edgeMargin: 0.004,
  maxDpr: 2,
  surfaces: {
    hoverPreview: true,
    workGridCards: true,
    nextProject: true,
    caseStudyReveals: true,
  },
};

/**
 * Surface-specific conservative defaults so each placement maintains clear hierarchy:
 * - Floating preview: subtle fluid switch + transient chromatic highlight.
 * - Work grid cards: restrained single-card liquid displacement only while hovered.
 * - Next Project banner: gentle organic hover response before route curtain transition.
 */
export const SURFACE_EFFECT_PRESETS: Record<
  Exclude<ImageEffectSurface, "caseStudyReveals">,
  {
    readonly variant: ImageEffectVariant;
    readonly distortionIntensity: number;
    readonly velocityIntensity: number;
    readonly rgbIntensity: number;
    readonly pointerSensitivity: number;
  }
> = {
  hoverPreview: {
    variant: "liquid-chromatic",
    distortionIntensity: 0.02,
    velocityIntensity: 0.014,
    rgbIntensity: 0.0028,
    pointerSensitivity: 0.85,
  },
  workGridCards: {
    variant: "liquid",
    distortionIntensity: 0.014,
    velocityIntensity: 0.01,
    rgbIntensity: 0.0014,
    pointerSensitivity: 0.75,
  },
  nextProject: {
    variant: "liquid",
    distortionIntensity: 0.015,
    velocityIntensity: 0.011,
    rgbIntensity: 0.0018,
    pointerSensitivity: 0.7,
  },
};

export function isImageEffectSurfaceEnabled(
  surface: ImageEffectSurface,
  config: ImageEffectsConfig = imageEffectsConfig
): boolean {
  if (!config.enabled) return false;
  return config.surfaces[surface];
}

/**
 * Resolves the active WebGL image shader policy by reusing Phase 8.1's deterministic
 * hardware/WebGL/reduced-motion capability classifier (`selectInitialQualityTier`).
 */
export function resolveImageEffectPolicy(
  signals: ThreeDeviceSignals,
  options?: {
    readonly surface?: ImageEffectSurface;
    readonly variant?: ImageEffectVariant;
    readonly qualityMode?: ImageEffectQualityMode;
    readonly enableWebGL?: boolean;
    readonly config?: ImageEffectsConfig;
  }
): ResolvedImageEffectPolicy {
  const config = options?.config ?? imageEffectsConfig;
  const variant = options?.variant ?? config.effectVariant;
  const qualityMode = options?.qualityMode ?? config.qualityMode;

  const surfaceEnabled = options?.surface
    ? isImageEffectSurfaceEnabled(options.surface, config)
    : config.enabled;

  if (
    !config.enabled ||
    !surfaceEnabled ||
    options?.enableWebGL === false ||
    variant === "none" ||
    variant === "editorial-scale" ||
    qualityMode === "fallback"
  ) {
    return {
      useWebGL: false,
      qualityTier: "fallback",
      allowChromatic: false,
      dprCap: 1,
      distortionScale: 0,
    };
  }

  // Always enforce non-WebGL fallback on touch-primary devices when mobilePolicy is "fallback"
  const detectedTier = selectInitialQualityTier(signals, {
    enabled: config.enabled,
    mobilePolicy: config.mobilePolicy === "fallback" ? "static-fallback" : "simplified",
  });

  if (detectedTier === "fallback" || signals.isTouchPrimary) {
    return {
      useWebGL: false,
      qualityTier: "fallback",
      allowChromatic: false,
      dprCap: 1,
      distortionScale: 0,
    };
  }

  const effectiveTier = qualityMode === "auto" ? detectedTier : qualityMode;

  if (effectiveTier === "low") {
    return {
      useWebGL: true,
      qualityTier: "low",
      allowChromatic: false,
      dprCap: 1,
      distortionScale: 0.65,
    };
  }

  if (effectiveTier === "medium") {
    return {
      useWebGL: true,
      qualityTier: "medium",
      allowChromatic: variant === "liquid-chromatic",
      dprCap: Math.min(1.5, config.maxDpr),
      distortionScale: 0.85,
    };
  }

  return {
    useWebGL: true,
    qualityTier: "high",
    allowChromatic: variant === "liquid-chromatic",
    dprCap: config.maxDpr,
    distortionScale: 1,
  };
}

/**
 * Deterministic finite-state lifecycle reducer for floating project previews (Section 10).
 * Prevents stuck states across rapid enter/switch/leave/route-reset sequences.
 */
export function transitionPreviewLifecycle(
  current: PreviewLifecycleState,
  event: PreviewLifecycleEvent
): PreviewLifecycleState {
  switch (event) {
    case "reset":
    case "left":
      return "idle";
    case "enter":
      if (current === "idle" || current === "leaving") return "entering";
      return "switching";
    case "entered":
      if (current === "entering") return "active";
      return current;
    case "switch":
      if (current === "idle" || current === "leaving") return "entering";
      return "switching";
    case "switched":
      if (current === "switching") return "active";
      return current;
    case "leave":
      if (current === "idle") return "idle";
      return "leaving";
  }
}

export function clampEffectIntensity(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, value));
}
