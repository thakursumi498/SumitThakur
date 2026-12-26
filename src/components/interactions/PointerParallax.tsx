"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { POINTER_PARALLAX_INTENSITIES } from "@/config/interactions";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap } from "@/lib/animations";
import type { PointerParallaxIntensity } from "@/types/interactions";
import { cn } from "@/lib/utils";

export interface PointerParallaxProps {
  children: ReactNode;
  /** Displacement range: subtle (5px), standard (10px), strong (18px) */
  intensity?: PointerParallaxIntensity;
  /** Opposing depth separation between foreground and background layers */
  layer?: "foreground" | "background";
  /** Smooth GSAP quickTo duration in seconds */
  duration?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable pointer-driven subtle depth parallax (Prompt 09 Section 19).
 *
 * Uses its own isolated transform container so it composes cleanly alongside
 * ScrollTrigger `<Parallax>` without conflicting transform writes.
 * Automatically disabled on touch/coarse pointers and under `prefers-reduced-motion`.
 */
export function PointerParallax({
  children,
  intensity = "standard",
  layer = "foreground",
  duration = 0.45,
  disabled = false,
  className,
}: PointerParallaxProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const canAnimate =
    !disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || !canAnimate) {
      return;
    }

    ensureGsapRegistered();

    const maxPx = POINTER_PARALLAX_INTENSITIES[intensity];
    const sign = layer === "background" ? -1 : 1;

    const quickX = gsap.quickTo(inner, "x", { duration, ease: "power3.out" });
    const quickY = gsap.quickTo(inner, "y", { duration, ease: "power3.out" });

    let cachedRect: DOMRect | null = null;

    const invalidate = () => {
      cachedRect = null;
    };

    const handleEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      cachedRect = outer.getBoundingClientRect();
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (!cachedRect) {
        cachedRect = outer.getBoundingClientRect();
      }

      const normX = ((event.clientX - cachedRect.left) / Math.max(cachedRect.width, 1) - 0.5) * 2;
      const normY = ((event.clientY - cachedRect.top) / Math.max(cachedRect.height, 1) - 0.5) * 2;

      quickX(Math.max(-1, Math.min(1, normX)) * maxPx * sign);
      quickY(Math.max(-1, Math.min(1, normY)) * maxPx * sign);
    };

    const handleLeave = () => {
      cachedRect = null;
      quickX(0);
      quickY(0);
    };

    outer.addEventListener("pointerenter", handleEnter, { passive: true });
    outer.addEventListener("pointermove", handleMove, { passive: true });
    outer.addEventListener("pointerleave", handleLeave, { passive: true });
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });

    return () => {
      outer.removeEventListener("pointerenter", handleEnter);
      outer.removeEventListener("pointermove", handleMove);
      outer.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      gsap.killTweensOf(inner);
      gsap.set(inner, { clearProps: "transform" });
    };
  }, [canAnimate, intensity, layer, duration]);

  return (
    <div
      ref={outerRef}
      data-pointer-parallax={canAnimate ? intensity : "static"}
      data-pointer-layer={layer}
      className={cn("relative", className)}
    >
      <div ref={innerRef} className="relative h-full w-full">
        {children}
      </div>
    </div>
  );
}
