"use client";

import { useRef, type RefObject } from "react";
import { useGlobeAnimation } from "@/hooks/useGlobeAnimation";
import { GLOBE_MERIDIAN_COUNT } from "@/lib/animations/globe";
import { cn } from "@/lib/utils";
import { GlobeWireframe } from "./GlobeWireframe";

export interface AnimatedGlobeProps {
  /** Visual diameter in CSS pixels (wireframe SVG size) */
  size?: number;
  /** Wireframe stroke color */
  strokeColor?: string;
  /** Wireframe stroke thickness in normalized 100×100 viewBox space (default scales cleanly with size) */
  strokeWidth?: number;
  /** Seconds for one seamless 360° rotation cycle (recommended: 8–14s) */
  rotationDuration?: number;
  /** Rotational direction around the tilted polar axis */
  rotationDirection?: "clockwise" | "counter-clockwise";
  /** Axial tilt in degrees (recommended: 10–20°) */
  axialTilt?: number;
  /** Enable continuous 3D rotation (false renders crisp static wireframe) */
  animated?: boolean;
  /** Pause rotation cleanly at current phase (e.g. hero motion control or route transition) */
  paused?: boolean;
  /** Optional imperative speed multiplier ref for restrained desktop hover feedback */
  speedMultiplierRef?: RefObject<number>;
  className?: string;
}

/**
 * Reusable lightweight 3D-projected SVG rotating wireframe globe (Prompt 13).
 *
 * Designed for Homepage Hero LocationBadge, About page, Contact page, and Footer.
 * Driven by the single authoritative GSAP ticker with zero React frame re-renders,
 * automatic offscreen + hidden-tab pause, and static reduced-motion fallback.
 */
export function AnimatedGlobe({
  size = 42,
  strokeColor = "currentColor",
  strokeWidth,
  rotationDuration = 11,
  rotationDirection = "clockwise",
  axialTilt = 14,
  animated = true,
  paused = false,
  speedMultiplierRef,
  className,
}: AnimatedGlobeProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const frontPathsRef = useRef<(SVGPathElement | null)[]>([]);
  const backPathsRef = useRef<(SVGPathElement | null)[]>([]);

  // Proportional viewBox stroke width so rendered pixels stay crisp (~0.9–1.35px) across sizes
  const computedStrokeWidth =
    strokeWidth ?? Math.max(1.45, Math.min(2.8, (1.15 / Math.max(size, 24)) * 100));

  const { isAnimating } = useGlobeAnimation(containerRef, frontPathsRef, backPathsRef, {
    rotationDurationSec: rotationDuration,
    rotationDirection,
    animated,
    paused,
    speedMultiplierRef,
    meridianCount: GLOBE_MERIDIAN_COUNT,
  });

  return (
    <span
      ref={containerRef}
      aria-hidden="true"
      data-animated-globe=""
      data-globe-animating={isAnimating ? "true" : "false"}
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      <GlobeWireframe
        size={size}
        strokeColor={strokeColor}
        strokeWidth={computedStrokeWidth}
        axialTilt={axialTilt}
        frontPathsRef={frontPathsRef}
        backPathsRef={backPathsRef}
      />
    </span>
  );
}
