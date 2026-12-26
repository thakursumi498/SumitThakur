"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { attachMagneticEffect, type MagneticAttachOptions } from "@/lib/animations";

export interface UseMagneticOptions extends Omit<MagneticAttachOptions, "strengthMultiplier"> {
  innerRef?: RefObject<HTMLElement | null>;
}

/**
 * Imperative hook attaching GSAP `quickTo` magnetic physics to stable hit + visual refs.
 */
export function useMagnetic(
  hitRef: RefObject<HTMLElement | null>,
  visualRef: RefObject<HTMLElement | null>,
  options: UseMagneticOptions = {}
): void {
  const { capabilities, isReducedMotion } = useAnimationContext();
  const { tuning } = useCursorContext();

  const canMagnetize =
    !options.disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  useEffect(() => {
    const hitEl = hitRef.current;
    const visualEl = visualRef.current;
    if (!hitEl || !visualEl || !canMagnetize) return;

    const innerEl =
      options.innerRef?.current ?? visualEl.querySelector<HTMLElement>("[data-magnetic-inner]");

    return attachMagneticEffect(hitEl, visualEl, innerEl, {
      ...options,
      strengthMultiplier: tuning.magneticStrengthMultiplier,
      disabled: !canMagnetize,
    });
  }, [hitRef, visualRef, canMagnetize, options, tuning.magneticStrengthMultiplier]);
}
