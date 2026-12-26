"use client";

import { useEffect, useRef } from "react";
import { MOTION_TOKENS } from "@/lib/animations/config";
import { subscribeScrollSnapshot } from "@/lib/animations/scroll";

export interface ScrollVelocityFrame {
  raw: number;
  smoothed: number;
  /** Clamped normalized velocity in [-1, 1] safe for decorative motion */
  normalized: number;
  isScrolling: boolean;
}

export interface UseScrollVelocityOptions {
  /** Exponential smoothing factor (0..1). Higher reacts faster. */
  smoothing?: number;
  /** Clamp ceiling in px/frame for normalized output. */
  clampMax?: number;
  /** Optional listener invoked on scroll ticks without forcing React re-renders. */
  onChange?: (smoothedVelocity: number, rawVelocity: number, frame: ScrollVelocityFrame) => void;
}

/**
 * Ref-first smoothed & clamped scroll velocity hook.
 * Updates refs cleanly on scroll with ZERO React re-renders per frame and
 * automatically zeros decorative velocity under `prefers-reduced-motion`.
 */
export function useScrollVelocity(options: UseScrollVelocityOptions = {}) {
  const {
    smoothing = MOTION_TOKENS.lenis.velocitySmoothing,
    clampMax = MOTION_TOKENS.lenis.velocityClampPx,
    onChange,
  } = options;

  const velocityRef = useRef(0);
  const rawVelocityRef = useRef(0);
  const normalizedVelocityRef = useRef(0);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const unsubscribe = subscribeScrollSnapshot((snapshot) => {
      if (snapshot.motionProfile === "reduced") {
        rawVelocityRef.current = 0;
        velocityRef.current = 0;
        normalizedVelocityRef.current = 0;
        onChangeRef.current?.(0, 0, {
          raw: 0,
          smoothed: 0,
          normalized: 0,
          isScrolling: snapshot.isScrolling,
        });
        return;
      }

      const clampedRaw = Math.max(-clampMax * 2, Math.min(clampMax * 2, snapshot.velocity));
      rawVelocityRef.current = clampedRaw;
      velocityRef.current = velocityRef.current + (clampedRaw - velocityRef.current) * smoothing;

      if (Math.abs(velocityRef.current) < 0.02 && Math.abs(clampedRaw) < 0.02) {
        velocityRef.current = 0;
      }

      const normalized = Math.max(-1, Math.min(1, velocityRef.current / clampMax));
      normalizedVelocityRef.current = normalized;

      onChangeRef.current?.(velocityRef.current, clampedRaw, {
        raw: clampedRaw,
        smoothed: velocityRef.current,
        normalized,
        isScrolling: snapshot.isScrolling,
      });
    });

    return unsubscribe;
  }, [smoothing, clampMax]);

  return { velocityRef, rawVelocityRef, normalizedVelocityRef };
}
