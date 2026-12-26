"use client";

import type { RefObject } from "react";
import { ensureGsapRegistered, ScrollTrigger, useGSAP } from "@/lib/animations";
import type { ThreeScrollState } from "@/types/three";

export interface ScrollSceneControllerProps {
  triggerRef: RefObject<HTMLElement | null>;
  scrollRef: RefObject<ThreeScrollState>;
  disabled: boolean;
}

/**
 * GSAP ScrollTrigger bridge for scroll-driven 3D sculpture orientation
 * (Phase 8.1 Section 14).
 *
 * Clean Animation Ownership:
 * - Writes ONLY normalized `0..1` scroll progress into `scrollRef.current.progress`.
 * - Never directly mutates Three.js meshes, preventing frame-loop conflicts with R3F `useFrame`.
 * - Cleans up its ScrollTrigger automatically on unmount or route transition.
 */
export function ScrollSceneController({
  triggerRef,
  scrollRef,
  disabled,
}: ScrollSceneControllerProps) {
  useGSAP(
    () => {
      const trigger = triggerRef.current;
      if (!trigger || disabled) {
        if (scrollRef.current) {
          scrollRef.current.progress = 0.5;
        }
        return;
      }

      ensureGsapRegistered();

      const st = ScrollTrigger.create({
        trigger,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          scrollRef.current.progress = self.progress;
        },
      });

      scrollRef.current.progress = st.progress;

      return () => {
        st.kill();
      };
    },
    { dependencies: [disabled, triggerRef], revertOnUpdate: true }
  );

  return null;
}
