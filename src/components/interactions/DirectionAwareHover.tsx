"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap, resolvePointerEdge } from "@/lib/animations";
import type { PointerEdgeDirection } from "@/types/interactions";
import { cn } from "@/lib/utils";

export interface DirectionAwareHoverProps {
  children: ReactNode;
  /** Content revealed smoothly from the exact pointer entry quadrant */
  overlay: ReactNode;
  disabled?: boolean;
  className?: string;
  overlayClassName?: string;
}

const EDGE_OFFSETS: Record<PointerEdgeDirection, { xPercent: number; yPercent: number }> = {
  top: { xPercent: 0, yPercent: -100 },
  bottom: { xPercent: 0, yPercent: 100 },
  left: { xPercent: -100, yPercent: 0 },
  right: { xPercent: 100, yPercent: 0 },
};

/**
 * Editorial direction-aware hover panel detecting exact entry/exit edge
 * via pure transform updates (zero layout thrash, touch & reduced-motion safe).
 */
export function DirectionAwareHover({
  children,
  overlay,
  disabled = false,
  className,
  overlayClassName,
}: DirectionAwareHoverProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const canAnimate =
    !disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  useEffect(() => {
    const root = rootRef.current;
    const overlayEl = overlayRef.current;
    if (!root || !overlayEl || !canAnimate) {
      return;
    }

    ensureGsapRegistered();
    gsap.set(overlayEl, { yPercent: 100, xPercent: 0, autoAlpha: 0 });

    const handleEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const edge = resolvePointerEdge(event.clientX, event.clientY, root.getBoundingClientRect());
      const start = EDGE_OFFSETS[edge];
      gsap.killTweensOf(overlayEl);
      gsap.fromTo(
        overlayEl,
        { xPercent: start.xPercent, yPercent: start.yPercent, autoAlpha: 1 },
        { xPercent: 0, yPercent: 0, autoAlpha: 1, duration: 0.38, ease: "power3.out" }
      );
    };

    const handleLeave = (event: PointerEvent) => {
      const edge = resolvePointerEdge(event.clientX, event.clientY, root.getBoundingClientRect());
      const end = EDGE_OFFSETS[edge];
      gsap.to(overlayEl, {
        xPercent: end.xPercent,
        yPercent: end.yPercent,
        autoAlpha: 0,
        duration: 0.32,
        ease: "power3.inOut",
        overwrite: "auto",
      });
    };

    root.addEventListener("pointerenter", handleEnter, { passive: true });
    root.addEventListener("pointerleave", handleLeave, { passive: true });

    return () => {
      root.removeEventListener("pointerenter", handleEnter);
      root.removeEventListener("pointerleave", handleLeave);
      gsap.killTweensOf(overlayEl);
    };
  }, [canAnimate]);

  return (
    <div
      ref={rootRef}
      data-direction-aware=""
      className={cn("relative overflow-hidden", className)}
    >
      {children}
      {canAnimate ? (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-10 flex items-end bg-[var(--color-charcoal)] p-6 text-[var(--color-white)]",
            overlayClassName
          )}
        >
          {overlay}
        </div>
      ) : null}
    </div>
  );
}
