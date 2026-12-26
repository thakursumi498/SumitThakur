import { featureFlags } from "@/lib/interactions/feature-flags";
import type { ThreeSceneConfig } from "@/types/three";

/**
 * Centralized Phase 8.1 WebGL & Signature 3D Sculpture Configuration (Section 29).
 *
 * - Set `enabled: false` (or `featureFlags.webglEnabled = false`) to cleanly disable
 *   WebGL everywhere while preserving layout and rendering the static fallback.
 * - Keeps all material, camera, quality tier, DPR, pointer, idle, and scroll parameters
 *   in one authoritative module.
 */
export const threeSceneConfig: ThreeSceneConfig = {
  enabled: featureFlags.webglEnabled,
  location: "homepage-interlude",
  sculptureVariant: "st-monogram",
  mobilePolicy: "simplified",
  accentColor: "#455CE9",
  backgroundColor: "#1C1D20",
  camera: {
    fov: 34,
    near: 0.1,
    far: 40,
    position: [0, 0.04, 6.65],
    mobilePosition: [0, 0.04, 7.25],
  },
  materials: {
    chromeColor: "#E1E5EC",
    chromeMetalness: 0.94,
    chromeRoughness: 0.17,
    chromeClearcoat: 0.42,
    chromeClearcoatRoughness: 0.14,
    titaniumColor: "#50586B",
    titaniumMetalness: 0.9,
    titaniumRoughness: 0.22,
    accentRingMetalness: 0.86,
    accentRingRoughness: 0.2,
    accentRingEmissiveIntensity: 0.22,
    envMapIntensity: 1.45,
  },
  interaction: {
    pointerMaxRotX: 0.18,
    pointerMaxRotY: 0.3,
    pointerDepthShift: 0.14,
    pointerDamping: 4.5,
  },
  idleMotion: {
    floatAmplitude: 0.085,
    floatSpeed: 0.85,
    swayAmplitudeY: 0.16,
    swayAmplitudeX: 0.045,
    swaySpeed: 0.38,
    ringOrbitSpeed: 0.18,
  },
  scrollMotion: {
    rotationYRange: 0.62,
    rotationXRange: 0.14,
    verticalShift: 0.22,
    cameraZShift: -0.35,
  },
  performance: {
    degradeAvgFrameMs: 42,
    degradeSampleWindowSec: 2.5,
    maxAutoDowngrades: 1,
  },
  quality: {
    high: {
      tier: "high",
      dpr: [1, 1.75],
      antialias: true,
      tubeTubularSegments: 112,
      tubeRadialSegments: 28,
      bevelSegments: 5,
      ringSegments: 96,
      envResolution: 256,
      usePhysicalMaterial: true,
      useBrushedTexture: true,
      idleMotionMultiplier: 1,
    },
    medium: {
      tier: "medium",
      dpr: [1, 1.35],
      antialias: true,
      tubeTubularSegments: 76,
      tubeRadialSegments: 20,
      bevelSegments: 3,
      ringSegments: 64,
      envResolution: 128,
      usePhysicalMaterial: true,
      useBrushedTexture: false,
      idleMotionMultiplier: 0.9,
    },
    low: {
      tier: "low",
      dpr: [1, 1.25],
      antialias: true,
      tubeTubularSegments: 52,
      tubeRadialSegments: 14,
      bevelSegments: 2,
      ringSegments: 56,
      envResolution: 64,
      usePhysicalMaterial: false,
      useBrushedTexture: false,
      idleMotionMultiplier: 0.7,
    },
  },
  fallback: {
    mode: "static-image",
    staticImageSrc: "/images/real/brand/st-monogram.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADwAQCdASoQAAwAAwBSJaQAD4iumeU1DuAA/vXOzcnZnXJn4FmIuJrD3erE+87VB8k1iY0D3OIK66FsjcK/AnmbSEKFxwssKh+CgAAA",
    label: "Sculptural ST Monogram — interlocking brushed-silver S ribbon and dark gunmetal T",
  },
  section: {
    id: "signature-form",
    eyebrow: "Signature Mark · ST Monogram",
    headline: "Crafted in code, sculpted in light.",
    supportingCopy:
      "An interlocking brushed-silver and gunmetal ST monogram — pairing architectural geometry, metallic studio lighting, and restrained pointer-driven depth without compromising page speed.",
    specItems: [
      { label: "Form", value: "Sculptural ST Monogram" },
      { label: "Finish", value: "Brushed Silver & Gunmetal" },
      { label: "Interaction", value: "Perspective Tilt & Light Sheen" },
    ],
  },
};
