"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { createEditorialImageParallax } from "@/lib/animations";

export interface UseEditorialMediaAnimationOptions {
  wrapperRef: RefObject<HTMLDivElement | null>;
  layerRef: RefObject<HTMLDivElement | null>;
  naturalAspect?: number;
  enabled?: boolean;
}

export function useEditorialMediaAnimation({
  wrapperRef,
  layerRef,
  naturalAspect,
  enabled = true,
}: UseEditorialMediaAnimationOptions): { isReducedMotion: boolean } {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const effectiveReduced = !enabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const layer = layerRef.current;
    if (!wrapper || !layer || effectiveReduced) {
      return;
    }

    return createEditorialImageParallax({
      wrapper,
      layer,
      naturalAspect,
      simplified: isSimplified,
    });
  }, [wrapperRef, layerRef, naturalAspect, effectiveReduced, isSimplified]);

  return { isReducedMotion: effectiveReduced };
}
