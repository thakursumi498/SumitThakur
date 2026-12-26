"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { attachMagneticEffect } from "@/lib/animations";
import type { MagneticPresetName } from "@/types/interactions";
import { cn } from "@/lib/utils";
import { useCursorContext } from "./CursorProvider";

export interface MagneticProps {
  children: ReactNode;
  /** Magnetic feel preset: "subtle" (nav), "standard" (buttons), "strong" (circular CTAs) */
  preset?: MagneticPresetName;
  /** Optional custom outer pull strength override */
  strength?: number;
  /** Optional custom inner text parallax strength override */
  innerStrength?: number;
  /** Optional maximum displacement cap in pixels */
  maxOffsetPx?: number;
  /** Optional custom return animation duration in seconds */
  returnDuration?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable GSAP `quickTo` magnetic container (Dennis Snellenberg tactile physics).
 *
 * Architectural invariant: the outer hit wrapper remains 100% stationary so
 * hovering near button boundaries never triggers enter/leave flicker or missed clicks.
 * Only the inner visual wrapper and any descendant `[data-magnetic-inner]` animate.
 * Automatically disabled on touch/coarse pointers and under `prefers-reduced-motion`.
 */
export function Magnetic({
  children,
  preset = "standard",
  strength,
  innerStrength,
  maxOffsetPx,
  returnDuration,
  disabled = false,
  className,
}: MagneticProps) {
  const hitRef = useRef<HTMLSpanElement | null>(null);
  const visualRef = useRef<HTMLSpanElement | null>(null);

  const { capabilities, isReducedMotion } = useAnimationContext();
  const { tuning } = useCursorContext();

  const canMagnetize =
    !disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  useEffect(() => {
    const hitEl = hitRef.current;
    const visualEl = visualRef.current;
    if (!hitEl || !visualEl || !canMagnetize) {
      return;
    }

    const innerEl = visualEl.querySelector<HTMLElement>("[data-magnetic-inner]");

    return attachMagneticEffect(hitEl, visualEl, innerEl, {
      preset,
      outerStrength: strength,
      innerStrength,
      maxOffsetPx,
      returnDuration,
      strengthMultiplier: tuning.magneticStrengthMultiplier,
      disabled: !canMagnetize,
    });
  }, [
    canMagnetize,
    preset,
    strength,
    innerStrength,
    maxOffsetPx,
    returnDuration,
    tuning.magneticStrengthMultiplier,
  ]);

  return (
    <span
      ref={hitRef}
      data-magnetic={canMagnetize ? preset : "static"}
      className={cn("inline-flex", className)}
    >
      <span ref={visualRef} className="inline-flex">
        {children}
      </span>
    </span>
  );
}
