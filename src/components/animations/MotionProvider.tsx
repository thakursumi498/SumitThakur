"use client";

import type { ReactNode } from "react";

export interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Lightweight global motion boundary (Phase 9.2).
 *
 * The portfolio's runtime animations are driven by GSAP 3.15, Lenis, Three.js, and CSS —
 * zero `motion/react` primitives are mounted in production. Keeping this passthrough boundary
 * preserves the provider contract while removing the unused `motion` runtime from every route.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <>{children}</>;
}
