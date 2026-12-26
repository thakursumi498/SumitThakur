export type ThreeQualityTier = "high" | "medium" | "low" | "fallback";

export type ThreeSculptureVariant = "st-monogram";

export type ThreeSceneLocation = "homepage-interlude";

export type ThreeMobilePolicy = "simplified" | "static-fallback";

export interface ThreeDeviceSignals {
  readonly webglSupported: boolean;
  readonly webgl2Supported: boolean;
  readonly reducedMotion: boolean;
  readonly saveData: boolean;
  readonly isTouchPrimary: boolean;
  readonly hardwareConcurrency: number | null;
  readonly deviceMemoryGb: number | null;
  readonly rendererHint?: string | null;
}

export interface ThreeQualitySpec {
  readonly tier: Exclude<ThreeQualityTier, "fallback">;
  readonly dpr: readonly [number, number];
  readonly antialias: boolean;
  readonly tubeTubularSegments: number;
  readonly tubeRadialSegments: number;
  readonly bevelSegments: number;
  readonly ringSegments: number;
  readonly envResolution: number;
  readonly usePhysicalMaterial: boolean;
  readonly useBrushedTexture: boolean;
  readonly idleMotionMultiplier: number;
}

export interface ThreeSceneConfig {
  /** Master kill switch — set `false` to cleanly hide WebGL and render fallback/omit without breaking layouts. */
  readonly enabled: boolean;
  readonly location: ThreeSceneLocation;
  readonly sculptureVariant: ThreeSculptureVariant;
  readonly mobilePolicy: ThreeMobilePolicy;
  readonly accentColor: string;
  readonly backgroundColor: string;
  readonly camera: {
    readonly fov: number;
    readonly near: number;
    readonly far: number;
    readonly position: readonly [number, number, number];
    readonly mobilePosition: readonly [number, number, number];
  };
  readonly materials: {
    readonly chromeColor: string;
    readonly chromeMetalness: number;
    readonly chromeRoughness: number;
    readonly chromeClearcoat: number;
    readonly chromeClearcoatRoughness: number;
    readonly titaniumColor: string;
    readonly titaniumMetalness: number;
    readonly titaniumRoughness: number;
    readonly accentRingMetalness: number;
    readonly accentRingRoughness: number;
    readonly accentRingEmissiveIntensity: number;
    readonly envMapIntensity: number;
  };
  readonly interaction: {
    readonly pointerMaxRotX: number;
    readonly pointerMaxRotY: number;
    readonly pointerDepthShift: number;
    readonly pointerDamping: number;
  };
  readonly idleMotion: {
    readonly floatAmplitude: number;
    readonly floatSpeed: number;
    readonly swayAmplitudeY: number;
    readonly swayAmplitudeX: number;
    readonly swaySpeed: number;
    readonly ringOrbitSpeed: number;
  };
  readonly scrollMotion: {
    readonly rotationYRange: number;
    readonly rotationXRange: number;
    readonly verticalShift: number;
    readonly cameraZShift: number;
  };
  readonly performance: {
    /** Consecutive slow average frame window (ms) above which quality steps down once. */
    readonly degradeAvgFrameMs: number;
    readonly degradeSampleWindowSec: number;
    readonly maxAutoDowngrades: number;
  };
  readonly quality: Readonly<Record<Exclude<ThreeQualityTier, "fallback">, ThreeQualitySpec>>;
  readonly fallback: {
    readonly mode: "procedural-svg" | "static-image";
    readonly staticImageSrc: string | null;
    readonly blurDataURL?: string;
    readonly label: string;
  };
  readonly section: {
    readonly id: string;
    readonly eyebrow: string;
    readonly headline: string;
    readonly supportingCopy: string;
    readonly specItems: readonly { readonly label: string; readonly value: string }[];
  };
}

export interface ThreePointerState {
  x: number;
  y: number;
  active: boolean;
}

export interface ThreeScrollState {
  progress: number;
}
