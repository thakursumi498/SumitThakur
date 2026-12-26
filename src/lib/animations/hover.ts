import type {
  HoverFillDirection,
  ImageHoverPresetName,
  PointerEdgeDirection,
} from "@/types/interactions";

/**
 * Determines which edge of an element the pointer entered or exited from.
 * Used for smooth direction-aware hover fills and directional card reveals.
 */
export function resolvePointerEdge(
  clientX: number,
  clientY: number,
  rect: DOMRect
): PointerEdgeDirection {
  const relX = (clientX - rect.left - rect.width / 2) * (rect.height / Math.max(rect.width, 1));
  const relY = clientY - rect.top - rect.height / 2;
  const angle = Math.atan2(relY, relX);
  const quadrant = Math.round((angle * 4) / (2 * Math.PI) + 4) % 4;

  switch (quadrant) {
    case 0:
      return "right";
    case 1:
      return "bottom";
    case 2:
      return "left";
    default:
      return "top";
  }
}

/**
 * Computes GSAP start/exit percentage offsets for circular & pill background sweeps.
 * Supports Dennis Snellenberg's signature bottom-in -> top-out wave as well as
 * top-to-bottom and pointer-direction-aware entry/exit.
 */
export function resolveHoverFillOffsets(
  mode: HoverFillDirection,
  edge: PointerEdgeDirection
): { enterFromY: number; exitToY: number } {
  if (mode === "top") {
    return { enterFromY: -105, exitToY: 105 };
  }

  if (mode === "direction-aware") {
    return edge === "top" ? { enterFromY: -105, exitToY: -105 } : { enterFromY: 105, exitToY: 105 };
  }

  // Default Dennis Snellenberg editorial wave: enters from bottom, clears cleanly upward
  return { enterFromY: 105, exitToY: -105 };
}

export interface ImageHoverPresetSpec {
  id: ImageHoverPresetName;
  label: string;
  description: string;
  mediaScaleClass: string;
  cursorMode?: "project" | "media";
  cursorLabel?: string;
}

/**
 * Six restrained editorial image hover presets (Prompt 09 Section 18).
 * Zero 3D tilt distortion, zero heavy blurs, zero neon borders.
 */
export const IMAGE_HOVER_PRESETS: Record<ImageHoverPresetName, ImageHoverPresetSpec> = {
  scale: {
    id: "scale",
    label: "Editorial Scale (1.04×)",
    description: "Crisp GPU scale from 1 to 1.04 inside an overflow-clipped zero-radius frame.",
    mediaScaleClass: "group-hover/project:scale-[1.04]",
  },
  "scale-directional": {
    id: "scale-directional",
    label: "Scale + Subtle Shift",
    description: "Gentle 1.04× zoom paired with a restrained 4px upward editorial drift.",
    mediaScaleClass: "group-hover/project:scale-[1.04] group-hover/project:-translate-y-1",
  },
  "masked-reveal": {
    id: "masked-reveal",
    label: "Masked Frame Reveal",
    description: "Subtle 1.035× scale paired with an editorial hairline border accent.",
    mediaScaleClass: "group-hover/project:scale-[1.035]",
  },
  "arrow-entrance": {
    id: "arrow-entrance",
    label: "Directional Arrow Cue",
    description: "Minimal image stillness paired with crisp diagonal ArrowUpRight micro-motion.",
    mediaScaleClass: "group-hover/project:scale-[1.02]",
  },
  "view-cursor": {
    id: "view-cursor",
    label: "Contextual View Cursor",
    description: "Activates the 84px Electric Blue 'View' cursor over editorial project media.",
    mediaScaleClass: "group-hover/project:scale-[1.04]",
    cursorMode: "project",
    cursorLabel: "View",
  },
  "video-preview": {
    id: "video-preview",
    label: "Media / Video Preview",
    description: "Activates the Charcoal 'Play' cursor for interactive project walkthrough reels.",
    mediaScaleClass: "group-hover/project:scale-[1.03]",
    cursorMode: "media",
    cursorLabel: "Play",
  },
};
