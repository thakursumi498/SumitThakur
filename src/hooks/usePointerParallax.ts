"use client";

import { useEffect, type RefObject } from "react";
import { POINTER_PARALLAX_INTENSITIES } from "@/config/interactions";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap } from "@/lib/animations";
import type { PointerParallaxIntensity } from "@/types/interactions";

export interface UsePointerParallaxOptions {
  intensity?: PointerParallaxIntensity;
  layer?: "foreground" | "background";
  duration?: number;
  disabled?: boolean;
}

/**
 * Imperative hook applying subtle pointer-driven `quickTo` x/y parallax to an inner target ref.
 */
export function usePointerParallax(
  containerRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  options: UsePointerParallaxOptions = {}
): void {
  const {
    intensity = "standard",
    layer = "foreground",
    duration = 0.45,
    disabled = false,
  } = options;
  const { capabilities, isReducedMotion } = useAnimationContext();

  const canAnimate =
    !disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  useEffect(() => {
    const container = containerRef.current;
    const target = targetRef.current;
    if (!container || !target || !canAnimate) return;

    ensureGsapRegistered();

    const maxPx = POINTER_PARALLAX_INTENSITIES[intensity];
    const sign = layer === "background" ? -1 : 1;
    const quickX = gsap.quickTo(target, "x", { duration, ease: "power3.out" });
    const quickY = gsap.quickTo(target, "y", { duration, ease: "power3.out" });
    let rect: DOMRect | null = null;

    const invalidate = () => {
      rect = null;
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (!rect) rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      quickX(Math.max(-1, Math.min(1, nx)) * maxPx * sign);
      quickY(Math.max(-1, Math.min(1, ny)) * maxPx * sign);
    };

    const handleLeave = () => {
      rect = null;
      quickX(0);
      quickY(0);
    };

    container.addEventListener("pointermove", handleMove, { passive: true });
    container.addEventListener("pointerleave", handleLeave, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });

    return () => {
      container.removeEventListener("pointermove", handleMove);
      container.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      gsap.killTweensOf(target);
      gsap.set(target, { clearProps: "transform" });
    };
  }, [containerRef, targetRef, canAnimate, intensity, layer, duration]);
}
