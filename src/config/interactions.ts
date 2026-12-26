import type {
  CursorMode,
  CursorModeSpec,
  CursorTuningOverrides,
  MagneticPresetName,
  MagneticPresetSpec,
  PointerParallaxIntensity,
} from "@/types/interactions";

/**
 * Centralized pointer interaction presets & visual tokens (Prompt 09).
 * Uses only the locked editorial palette (#1C1D20, #FFFFFF, #455CE9, #999D9E).
 */
export const MAGNETIC_PRESETS: Record<MagneticPresetName, MagneticPresetSpec> = {
  subtle: {
    id: "subtle",
    label: "Subtle (Nav & Icons)",
    outerStrength: 0.22,
    innerStrength: 0.14,
    maxOffsetPx: 7,
    followDuration: 0.35,
    returnDuration: 0.55,
    returnEase: "power3.out",
  },
  standard: {
    id: "standard",
    label: "Standard (Buttons)",
    outerStrength: 0.32,
    innerStrength: 0.18,
    maxOffsetPx: 14,
    followDuration: 0.42,
    returnDuration: 0.65,
    returnEase: "power3.out",
  },
  strong: {
    id: "strong",
    label: "Strong (Circular CTAs)",
    outerStrength: 0.4,
    innerStrength: 0.22,
    maxOffsetPx: 24,
    followDuration: 0.42,
    returnDuration: 0.68,
    returnEase: "expo.out",
  },
};

export const CURSOR_MODES: Record<CursorMode, CursorModeSpec> = {
  default: {
    mode: "default",
    sizePx: 10,
    defaultLabel: "",
    background: "var(--color-charcoal)",
    foreground: "var(--color-white)",
    borderColor: "rgba(255, 255, 255, 0.32)",
    showByDefault: false,
  },
  link: {
    mode: "link",
    sizePx: 38,
    defaultLabel: "",
    background: "rgba(69, 92, 233, 0.14)",
    foreground: "var(--color-white)",
    borderColor: "var(--color-electric-blue)",
    showByDefault: true,
  },
  project: {
    mode: "project",
    sizePx: 84,
    defaultLabel: "View",
    background: "var(--color-electric-blue)",
    foreground: "var(--color-white)",
    borderColor: "transparent",
    showByDefault: true,
  },
  drag: {
    mode: "drag",
    sizePx: 76,
    defaultLabel: "Drag",
    background: "var(--color-charcoal)",
    foreground: "var(--color-white)",
    borderColor: "rgba(255, 255, 255, 0.22)",
    showByDefault: true,
  },
  media: {
    mode: "media",
    sizePx: 76,
    defaultLabel: "Play",
    background: "var(--color-charcoal)",
    foreground: "var(--color-white)",
    borderColor: "rgba(255, 255, 255, 0.22)",
    showByDefault: true,
  },
  external: {
    mode: "external",
    sizePx: 44,
    defaultLabel: "",
    background: "var(--color-electric-blue)",
    foreground: "var(--color-white)",
    borderColor: "transparent",
    showByDefault: true,
  },
  contact: {
    mode: "contact",
    sizePx: 16,
    defaultLabel: "",
    background: "var(--color-electric-blue)",
    foreground: "var(--color-white)",
    borderColor: "transparent",
    showByDefault: true,
  },
  hidden: {
    mode: "hidden",
    sizePx: 0,
    defaultLabel: "",
    background: "transparent",
    foreground: "transparent",
    borderColor: "transparent",
    showByDefault: false,
  },
};

export const POINTER_PARALLAX_INTENSITIES: Record<PointerParallaxIntensity, number> = {
  subtle: 5,
  standard: 10,
  strong: 18,
};

export const DEFAULT_CURSOR_TUNING: CursorTuningOverrides = {
  magneticStrengthMultiplier: 1,
  cursorInterpolationSec: 0.16,
  cursorSizeMultiplier: 1,
  hoverDurationMultiplier: 1,
  previewWidthPx: 372,
  showSubtleDefaultDot: false,
};

export const INTERACTION_CONFIG = {
  cursor: {
    scaleDuration: 0.26,
    labelDuration: 0.18,
    positionEase: "power3.out",
    scaleEase: "power3.out",
    nativeCursorInputSelector:
      "input, textarea, select, [contenteditable='true'], [data-cursor='hidden']",
  },
  hoverFill: {
    enterDuration: 0.42,
    exitDuration: 0.36,
    ease: "power3.inOut",
  },
  preview: {
    defaultWidthDesktopPx: 372,
    defaultWidthLargePx: 444,
    aspectRatio: 4 / 3,
    followDuration: 0.22,
    scaleDuration: 0.34,
    slideDuration: 0.42,
    viewportMarginPx: 24,
    topSafeOffsetPx: 88,
  },
} as const;
