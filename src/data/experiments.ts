import { PORTFOLIO_ASSETS } from "@/config/assets";
import type { PortfolioAssetId } from "@/types/assets";

export type ExperimentCategory =
  "Pointer Physics" | "Variable Typography" | "Real-Time 3D" | "WebGL Shaders" | "Spatial UI";

export type ExperimentInteractionType =
  "pointer-and-keyboard" | "pointer-and-sliders" | "controls-and-drag" | "drag-and-keyboard";

/** Controlled allow-list of static component keys mapped inside `PlaygroundGrid` (no dynamic arbitrary imports) */
export type ExperimentComponentKey =
  | "magnetic-field"
  | "interactive-typography"
  | "interactive-material"
  | "image-distortion"
  | "draggable-composition";

export interface PlaygroundExperiment {
  readonly id: ExperimentComponentKey;
  readonly componentKey: ExperimentComponentKey;
  readonly slug: string;
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly category: ExperimentCategory;
  readonly technologies: readonly string[];
  /** Strongly typed reference into `PORTFOLIO_ASSETS` (null when procedural/non-image) */
  readonly previewAssetId: PortfolioAssetId | null;
  /** Resolved path derived from `PORTFOLIO_ASSETS[previewAssetId]` */
  readonly previewAsset: string | null;
  readonly interactionType: ExperimentInteractionType;
  readonly qualityRequirements: string;
  readonly usesWebGL: boolean;
  readonly enabled: boolean;
  readonly isPersonalDemo: true;
  readonly accessibilityNotes: string;
}

/**
 * Typed registry of personal interactive creative coding experiments (Phase 8.4 Section 16).
 *
 * Every entry is explicitly labeled as a personal engineering demonstration (`isPersonalDemo: true`),
 * distinct from production project case studies under `/work`.
 */
export const PLAYGROUND_EXPERIMENTS: readonly PlaygroundExperiment[] = [
  {
    id: "magnetic-field",
    componentKey: "magnetic-field",
    slug: "magnetic-field",
    number: "01",
    title: "Magnetic Field",
    description:
      "A 24-node geometric lattice that gently attracts or repels around pointer proximity before returning smoothly to equilibrium.",
    category: "Pointer Physics",
    technologies: ["TypeScript", "Spring Damping", "CSS Transforms", "IntersectionObserver"],
    previewAssetId: null,
    previewAsset: null,
    interactionType: "pointer-and-keyboard",
    qualityRequirements: "Lightweight DOM transforms; pauses automatically when offscreen.",
    usesWebGL: false,
    enabled: true,
    isPersonalDemo: true,
    accessibilityNotes:
      "Includes Attract/Repel mode switch, bounded radius slider, keyboard Pulse button, and static grid fallback under reduced motion.",
  },
  {
    id: "interactive-typography",
    componentKey: "interactive-typography",
    slug: "interactive-typography",
    number: "02",
    title: "Interactive Typography",
    description:
      "Variable font weight, optical size, and letter spacing modulated continuously by pointer position or manual typographic sliders.",
    category: "Variable Typography",
    technologies: ["DM Sans Variable", "CSS Font Variation Axes", "Pointer Tracking"],
    previewAssetId: null,
    previewAsset: null,
    interactionType: "pointer-and-sliders",
    qualityRequirements: "Zero WebGL overhead; preserves native selectable semantic text.",
    usesWebGL: false,
    enabled: true,
    isPersonalDemo: true,
    accessibilityNotes:
      "Full keyboard weight slider and preset buttons; remains crisp static readable text under reduced motion.",
  },
  {
    id: "interactive-material",
    componentKey: "interactive-material",
    slug: "interactive-material",
    number: "03",
    title: "Interactive Material Studio",
    description:
      "Explore how PBR metalness, surface roughness, rotation speed, and accent illumination shape an original procedural 3D sculpture.",
    category: "Real-Time 3D",
    technologies: ["Three.js", "WebGL PBR", "Dynamic Import", "Explicit GPU Disposal"],
    previewAssetId: null,
    previewAsset: null,
    interactionType: "pointer-and-sliders",
    qualityRequirements:
      "Lazy-loaded WebGL context mounted strictly on activation (<= 1 active GPU lab).",
    usesWebGL: true,
    enabled: true,
    isPersonalDemo: true,
    accessibilityNotes:
      "Keyboard-operable range sliders, color swatches, pause toggle, and static vector fallback when WebGL is unavailable or reduced motion is active.",
  },
  {
    id: "image-distortion",
    componentKey: "image-distortion",
    slug: "image-distortion",
    number: "04",
    title: "Liquid Shader Lab",
    description:
      "Controlled sandbox over the Phase 8.2 GLSL liquid distortion and transient chromatic aberration shader using approved portfolio visuals.",
    category: "WebGL Shaders",
    technologies: ["GLSL", "Three.js ShaderMaterial", "DistortionImage", "Next/Image Fallback"],
    previewAssetId: "staffsphere-cover",
    previewAsset: PORTFOLIO_ASSETS["staffsphere-cover"].src,
    interactionType: "pointer-and-sliders",
    qualityRequirements:
      "Reuses Phase 8.2 bounded shader intensities and on-demand WebGL disposal.",
    usesWebGL: true,
    enabled: true,
    isPersonalDemo: true,
    accessibilityNotes:
      "Underlying Next.js <Image> always remains accessible; includes WebGL fallback toggle and bounded intensity cap.",
  },
  {
    id: "draggable-composition",
    componentKey: "draggable-composition",
    slug: "draggable-composition",
    number: "05",
    title: "Draggable Editorial Canvas",
    description:
      "Four tactile studio artifacts bounded inside a calm spatial frame — reposition freely via pointer drag, single-pointer Move controls, or keyboard arrow nudging.",
    category: "Spatial UI",
    technologies: ["Pointer Events", "Bounds Clamping", "Keyboard Spatial Control"],
    previewAssetId: null,
    previewAsset: null,
    interactionType: "drag-and-keyboard",
    qualityRequirements: "Zero external drag libraries; never intercepts vertical page scrolling.",
    usesWebGL: false,
    enabled: true,
    isPersonalDemo: true,
    accessibilityNotes:
      "Focus any artifact and use Arrow keys to reposition in 16px steps or press Enter to bring forward; includes Reset Layout button.",
  },
] as const;

export function getEnabledPlaygroundExperiments(): readonly PlaygroundExperiment[] {
  return PLAYGROUND_EXPERIMENTS.filter((exp) => exp.enabled);
}
