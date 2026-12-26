"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { INTERACTION_CONFIG } from "@/config/interactions";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  ensureGsapRegistered,
  gsap,
  resolveHoverFillOffsets,
  resolvePointerEdge,
} from "@/lib/animations";
import type { HoverFillDirection } from "@/types/interactions";
import { cn } from "@/lib/utils";
import { useCursorContext } from "./CursorProvider";

export interface HoverFillProps {
  children: ReactNode;
  /** Fill entry/exit direction: "bottom" (Dennis wave), "top", or "direction-aware" */
  direction?: HoverFillDirection;
  /** Solid background fill token class (never gradients) */
  fillClassName?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable GSAP animated background fill surface for circular, pill, and editorial buttons.
 * Animates a GPU-transformed circular curtain layer strictly beneath the `z-10` content slot.
 */
export function HoverFill({
  children,
  direction = "bottom",
  fillClassName = "bg-[var(--color-electric-blue)]",
  disabled = false,
  className,
}: HoverFillProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLSpanElement | null>(null);

  const { capabilities, isReducedMotion } = useAnimationContext();
  const { tuning } = useCursorContext();

  const canAnimate =
    !disabled && capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;

  useEffect(() => {
    const root = rootRef.current;
    const layer = layerRef.current;
    if (!root || !layer || !canAnimate) {
      return;
    }

    ensureGsapRegistered();
    const restY = direction === "top" ? -120 : 120;
    gsap.set(layer, { yPercent: restY });

    const enterDuration =
      INTERACTION_CONFIG.hoverFill.enterDuration * tuning.hoverDurationMultiplier;
    const exitDuration = INTERACTION_CONFIG.hoverFill.exitDuration * tuning.hoverDurationMultiplier;

    const handleEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const edge = resolvePointerEdge(event.clientX, event.clientY, root.getBoundingClientRect());
      const { enterFromY } = resolveHoverFillOffsets(direction, edge);
      gsap.killTweensOf(layer);
      gsap.fromTo(
        layer,
        { yPercent: enterFromY > 0 ? 120 : -120 },
        {
          yPercent: 0,
          duration: enterDuration,
          ease: INTERACTION_CONFIG.hoverFill.ease,
        }
      );
    };

    const handleLeave = (event: PointerEvent) => {
      const edge = resolvePointerEdge(event.clientX, event.clientY, root.getBoundingClientRect());
      const { exitToY } = resolveHoverFillOffsets(direction, edge);
      gsap.to(layer, {
        yPercent: exitToY > 0 ? 120 : -120,
        duration: exitDuration,
        ease: INTERACTION_CONFIG.hoverFill.ease,
        overwrite: "auto",
      });
    };

    const handleFocusIn = () => {
      gsap.to(layer, {
        yPercent: 0,
        duration: enterDuration,
        ease: INTERACTION_CONFIG.hoverFill.ease,
        overwrite: "auto",
      });
    };

    const handleFocusOut = () => {
      gsap.to(layer, {
        yPercent: restY,
        duration: exitDuration,
        ease: INTERACTION_CONFIG.hoverFill.ease,
        overwrite: "auto",
      });
    };

    root.addEventListener("pointerenter", handleEnter, { passive: true });
    root.addEventListener("pointerleave", handleLeave, { passive: true });
    root.addEventListener("focusin", handleFocusIn);
    root.addEventListener("focusout", handleFocusOut);

    return () => {
      root.removeEventListener("pointerenter", handleEnter);
      root.removeEventListener("pointerleave", handleLeave);
      root.removeEventListener("focusin", handleFocusIn);
      root.removeEventListener("focusout", handleFocusOut);
      gsap.killTweensOf(layer);
      gsap.set(layer, { clearProps: "transform" });
    };
  }, [canAnimate, direction, tuning.hoverDurationMultiplier]);

  return (
    <div
      ref={rootRef}
      data-hover-fill={direction}
      data-gsap-fill={canAnimate ? "active" : undefined}
      className={cn("ds-fill-trigger relative overflow-hidden", className)}
    >
      <span ref={layerRef} aria-hidden="true" className={cn("ds-fill-layer", fillClassName)} />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
