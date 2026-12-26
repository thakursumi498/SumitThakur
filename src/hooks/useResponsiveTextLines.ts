"use client";

import { useEffect, useState, type RefObject } from "react";
import { waitForFontsReady } from "@/lib/animations";

export interface UseResponsiveTextLinesOptions {
  /** Skip measurement completely (e.g., when disabled) */
  disabled?: boolean;
  /** Optional callback triggered only when measured line count changes */
  onLineCountChange?: (lineCount: number) => void;
}

export interface ResponsiveTextLinesMetrics {
  lineCount: number;
  fontsReady: boolean;
}

/**
 * Lightweight, resize-aware line metrics hook (Prompt 14).
 *
 * Estimates rendered visual line count from computed `lineHeight` and element height
 * only after web fonts finish loading and when the element's inline width changes —
 * zero per-frame measurement, zero DOM mutation, zero extra dependencies.
 */
export function useResponsiveTextLines(
  elementRef: RefObject<HTMLElement | null>,
  options: UseResponsiveTextLinesOptions = {}
): ResponsiveTextLinesMetrics {
  const { disabled = false, onLineCountChange } = options;
  const [lineCount, setLineCount] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    const el = elementRef.current;
    if (!el || disabled || typeof window === "undefined") {
      return;
    }

    let cancelled = false;
    let lastWidth = -1;
    let lastLineCount = -1;
    let resizeObserver: ResizeObserver | null = null;

    const measure = () => {
      if (cancelled || !el.isConnected) return;

      // Prefer exact GSAP SplitText generated line count when active
      const splitLines = el.querySelectorAll(".intro-split-line");
      let count = splitLines.length;

      if (count === 0) {
        const style = window.getComputedStyle(el);
        const lh = parseFloat(style.lineHeight);
        const rect = el.getBoundingClientRect();
        if (Number.isFinite(lh) && lh > 0 && rect.height > 0) {
          count = Math.max(1, Math.round(rect.height / lh));
        }
      }

      if (count > 0 && count !== lastLineCount) {
        lastLineCount = count;
        setLineCount(count);
        onLineCountChange?.(count);
      }
    };

    void waitForFontsReady().then(() => {
      if (cancelled || !el.isConnected) return;
      setFontsReady(true);
      measure();

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          const nextWidth = Math.round(entry?.contentRect.width ?? el.clientWidth);
          if (nextWidth !== lastWidth) {
            lastWidth = nextWidth;
            measure();
          }
        });
        resizeObserver.observe(el);
      }
    });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      resizeObserver = null;
    };
  }, [elementRef, disabled, onLineCountChange]);

  return { lineCount, fontsReady };
}
