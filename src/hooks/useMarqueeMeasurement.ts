"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  computeMarqueeCloneCount,
  type MarqueeMeasurementSnapshot,
} from "@/lib/animations/marquee";

export interface UseMarqueeMeasurementOptions {
  /** Called imperatively when unit width changes so offset phase can be preserved cleanly */
  onUnitWidthChange?: (prevWidth: number, nextWidth: number, viewportWidth: number) => void;
  disabled?: boolean;
}

export interface UseMarqueeMeasurementResult extends MarqueeMeasurementSnapshot {
  /** Imperative ref always holding latest unitWidth without waiting for React state */
  unitWidthRef: RefObject<number>;
}

/**
 * Responsive marquee measurement hook (Prompt 12 Section 9).
 *
 * Uses `ResizeObserver`, `document.fonts.ready`, and `orientationchange` to measure
 * actual rendered typography width and calculate required clone counts across
 * 320px–2560px+ viewports, without ever measuring layout inside animation frames.
 */
export function useMarqueeMeasurement(
  viewportRef: RefObject<HTMLElement | null>,
  unitRef: RefObject<HTMLElement | null>,
  options: UseMarqueeMeasurementOptions = {}
): UseMarqueeMeasurementResult {
  const { onUnitWidthChange, disabled = false } = options;

  const [snapshot, setSnapshot] = useState<MarqueeMeasurementSnapshot>({
    viewportWidth: 0,
    unitWidth: 0,
    cloneCount: 2,
  });

  const unitWidthRef = useRef(0);
  const onChangeRef = useRef(onUnitWidthChange);

  useEffect(() => {
    onChangeRef.current = onUnitWidthChange;
  }, [onUnitWidthChange]);

  useEffect(() => {
    if (disabled) return;
    const viewport = viewportRef.current;
    const unit = unitRef.current;
    if (!viewport || !unit) return;

    let rafId: number | null = null;
    let cancelled = false;

    const runMeasurement = () => {
      if (cancelled) return;
      const nextViewportWidth = viewport.getBoundingClientRect().width;
      const nextUnitWidth = unit.getBoundingClientRect().width;

      if (nextUnitWidth <= 0) return;

      const prevUnitWidth = unitWidthRef.current;
      unitWidthRef.current = nextUnitWidth;

      if (prevUnitWidth > 0 && Math.abs(prevUnitWidth - nextUnitWidth) > 0.5) {
        onChangeRef.current?.(prevUnitWidth, nextUnitWidth, nextViewportWidth);
      }

      const nextCloneCount = computeMarqueeCloneCount(nextViewportWidth, nextUnitWidth);
      setSnapshot((prev) => {
        if (
          prev.cloneCount === nextCloneCount &&
          Math.abs(prev.unitWidth - nextUnitWidth) < 1 &&
          Math.abs(prev.viewportWidth - nextViewportWidth) < 1
        ) {
          return prev;
        }
        return {
          viewportWidth: Math.round(nextViewportWidth),
          unitWidth: Math.round(nextUnitWidth),
          cloneCount: nextCloneCount,
        };
      });
    };

    const scheduleMeasurement = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        runMeasurement();
      });
    };

    runMeasurement();

    const resizeObserver = new ResizeObserver(scheduleMeasurement);
    resizeObserver.observe(viewport);
    resizeObserver.observe(unit);

    window.addEventListener("orientationchange", scheduleMeasurement, { passive: true });

    // Recalculate once web fonts (DM Sans) finish loading so letter spacing width is exact
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          scheduleMeasurement();
        }
      });
    }

    return () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      window.removeEventListener("orientationchange", scheduleMeasurement);
    };
  }, [viewportRef, unitRef, disabled]);

  return {
    ...snapshot,
    unitWidthRef,
  };
}
