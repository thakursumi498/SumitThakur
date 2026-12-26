export type CursorMode =
  "default" | "link" | "project" | "drag" | "media" | "external" | "contact" | "hidden";

export type MagneticPresetName = "subtle" | "standard" | "strong";

export type HoverFillDirection = "bottom" | "top" | "direction-aware";

export type PointerEdgeDirection = "top" | "bottom" | "left" | "right";

export type PointerParallaxIntensity = "subtle" | "standard" | "strong";

export type ImageHoverPresetName =
  | "scale"
  | "scale-directional"
  | "masked-reveal"
  | "arrow-entrance"
  | "view-cursor"
  | "video-preview";

export interface PointerSnapshot {
  x: number;
  y: number;
  deltaX: number;
  deltaY: number;
  velocityX: number;
  velocityY: number;
  speed: number;
  directionX: -1 | 0 | 1;
  directionY: -1 | 0 | 1;
  isVisible: boolean;
  hasMoved: boolean;
  isTouchInput: boolean;
}

export interface MagneticPresetSpec {
  id: MagneticPresetName;
  label: string;
  outerStrength: number;
  innerStrength: number;
  maxOffsetPx: number;
  followDuration: number;
  returnDuration: number;
  returnEase: string;
}

export interface CursorModeSpec {
  mode: CursorMode;
  sizePx: number;
  defaultLabel: string;
  background: string;
  foreground: string;
  borderColor: string;
  showByDefault: boolean;
}

export interface CursorTuningOverrides {
  /** Multiplier applied to magnetic displacement (default: 1) */
  magneticStrengthMultiplier: number;
  /** Cursor follow interpolation duration in seconds (default: 0.16) */
  cursorInterpolationSec: number;
  /** Multiplier applied to custom cursor dimensions (default: 1) */
  cursorSizeMultiplier: number;
  /** Multiplier applied to hover fill transitions (default: 1) */
  hoverDurationMultiplier: number;
  /** Floating project preview width in pixels on desktop (default: 368) */
  previewWidthPx: number;
  /** Optional dev-preview toggle to show subtle 10px default dot outside targets */
  showSubtleDefaultDot: boolean;
}

export interface CursorStateEntry {
  id: string;
  mode: CursorMode;
  label?: string;
}

export interface CursorContextValue {
  mode: CursorMode;
  label: string;
  /** True when fine pointer + hover + non-reduced-motion are active and not suppressed */
  isEnabled: boolean;
  /** True while suppressed by preloader, route transition, text inputs, or touch input */
  isSuppressed: boolean;
  isHidden: boolean;
  tuning: CursorTuningOverrides;
  setCursorMode: (mode: CursorMode, label?: string) => void;
  setCursorLabel: (label: string) => void;
  pushCursorState: (entry: CursorStateEntry) => void;
  popCursorState: (id: string) => void;
  resetCursor: () => void;
  hideCursor: () => void;
  showCursor: () => void;
  setTuningOverrides: (patch: Partial<CursorTuningOverrides>) => void;
  resetTuningOverrides: () => void;
}

export interface FloatingPreviewItem {
  id: string;
  title: string;
  category: string;
  imageSrc: string | null;
  alt: string;
  accentBg?: string;
  placeholderLabel?: string;
}
