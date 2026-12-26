"use client";

import { useEffect, type RefObject } from "react";
import type { ThreePointerState } from "@/types/three";

export interface PointerInteractionProps {
  containerRef: RefObject<HTMLElement | null>;
  pointerRef: RefObject<ThreePointerState>;
  disabled: boolean;
}

/**
 * Container-scoped normalized pointer listener for 3D tilt (Phase 8.1 Section 13).
 *
 * - Writes normalized `[-1, 1]` coordinates directly into `pointerRef.current`
 *   (zero React re-renders, zero DOM writes, zero interference with global `CustomCursor`).
 * - Disabled cleanly on touch devices, reduced-motion, or when paused.
 */
export function PointerInteraction({
  containerRef,
  pointerRef,
  disabled,
}: PointerInteractionProps) {
  useEffect(() => {
    const container = containerRef.current;
    const pointer = pointerRef.current;
    if (!container || !pointer || disabled) {
      if (pointer) {
        pointer.x = 0;
        pointer.y = 0;
        pointer.active = false;
      }
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
    };

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      pointer.x = 0;
      pointer.y = 0;
      pointer.active = false;
    };
  }, [containerRef, disabled, pointerRef]);

  return null;
}
