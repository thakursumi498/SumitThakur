"use client";

import { useEffect, useRef, useState } from "react";
import {
  getScrollSnapshot,
  MOTION_TOKENS,
  subscribeScrollSnapshot,
  type ScrollDirection,
} from "@/lib/animations";

export interface UseScrollDirectionOptions {
  /** Minimum cumulative pixel movement before flipping direction (prevents micro jitter). */
  threshold?: number;
  /** Idle reset delay in ms after scrolling stops (0 disables auto-idle). */
  idleDelayMs?: number;
}

/**
 * Hysteresis-stabilized scroll direction hook ("up" | "down" | "idle").
 * Re-renders consumers ONLY when the discrete direction state actually changes.
 */
export function useScrollDirection(options: UseScrollDirectionOptions = {}): ScrollDirection {
  const { threshold = MOTION_TOKENS.lenis.directionThresholdPx, idleDelayMs = 260 } = options;
  const [direction, setDirection] = useState<ScrollDirection>("idle");
  const anchorYRef = useRef<number>(0);
  const currentDirRef = useRef<ScrollDirection>("idle");

  useEffect(() => {
    anchorYRef.current = getScrollSnapshot().scrollY || window.scrollY;
    let idleTimer: number | null = null;

    const resetIdleTimer = () => {
      if (idleDelayMs <= 0) return;
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
      idleTimer = window.setTimeout(() => {
        if (currentDirRef.current !== "idle") {
          currentDirRef.current = "idle";
          setDirection("idle");
        }
      }, idleDelayMs);
    };

    const unsubscribe = subscribeScrollSnapshot((snapshot) => {
      if (!snapshot.isScrolling && snapshot.direction === "idle" && idleDelayMs > 0) {
        anchorYRef.current = snapshot.scrollY;
        if (currentDirRef.current !== "idle") {
          currentDirRef.current = "idle";
          setDirection("idle");
        }
        return;
      }

      const delta = snapshot.scrollY - anchorYRef.current;
      if (Math.abs(delta) < threshold) {
        return;
      }

      const nextDir: ScrollDirection = delta > 0 ? "down" : "up";
      anchorYRef.current = snapshot.scrollY;

      if (nextDir !== currentDirRef.current) {
        currentDirRef.current = nextDir;
        setDirection(nextDir);
      }

      resetIdleTimer();
    });

    return () => {
      unsubscribe();
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
      }
    };
  }, [threshold, idleDelayMs]);

  return direction;
}
