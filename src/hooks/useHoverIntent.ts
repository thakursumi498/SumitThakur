"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseHoverIntentOptions {
  /** Delay before confirming hover enter (ms, default: 35ms) */
  enterDelayMs?: number;
  /** Delay before confirming hover leave (ms, default: 75ms) */
  leaveDelayMs?: number;
}

/**
 * Stabilized hover intent hook preventing rapid flicker when sweeping across
 * dense rows or preview triggers. Automatically ignores touch pointer events.
 */
export function useHoverIntent(options: UseHoverIntentOptions = {}) {
  const { enterDelayMs = 35, leaveDelayMs = 75 } = options;
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const onPointerEnter = useCallback(
    (event?: React.PointerEvent) => {
      if (event && event.pointerType === "touch") return;
      clearTimer();
      if (enterDelayMs <= 0) {
        setIsHovered(true);
        return;
      }
      timerRef.current = window.setTimeout(() => {
        setIsHovered(true);
        timerRef.current = null;
      }, enterDelayMs);
    },
    [clearTimer, enterDelayMs]
  );

  const onPointerLeave = useCallback(() => {
    clearTimer();
    if (leaveDelayMs <= 0) {
      setIsHovered(false);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setIsHovered(false);
      timerRef.current = null;
    }, leaveDelayMs);
  }, [clearTimer, leaveDelayMs]);

  useEffect(() => clearTimer, [clearTimer]);

  return { isHovered, onPointerEnter, onPointerLeave };
}
