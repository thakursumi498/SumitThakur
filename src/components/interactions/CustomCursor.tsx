"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { CURSOR_MODES, INTERACTION_CONFIG } from "@/config/interactions";
import {
  ensureGsapRegistered,
  getPointerSnapshot,
  gsap,
  subscribePointerSnapshot,
} from "@/lib/animations";
import type { CursorMode, CursorTuningOverrides } from "@/types/interactions";

export interface CustomCursorProps {
  mode: CursorMode;
  label: string;
  suppressed: boolean;
  tuning: CursorTuningOverrides;
}

/**
 * Editorial floating cursor indicator driven exclusively by GSAP `quickTo` transforms.
 *
 * - Strictly `pointer-events: none` and `aria-hidden="true"` (never blocks clicks or a11y).
 * - Preserves the native pointer for reading, forms, and text selection; enhances only
 *   when inside contextual cursor targets (or when subtle default dot is enabled).
 * - Zero React re-renders during pointer movement.
 */
export function CustomCursor({ mode, label, suppressed, tuning }: CustomCursorProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const spec = CURSOR_MODES[mode];
  const shouldRenderVisible =
    !suppressed &&
    mode !== "hidden" &&
    (spec.showByDefault || (mode === "default" && tuning.showSubtleDefaultDot));

  const scaledSize = Math.round(spec.sizePx * tuning.cursorSizeMultiplier);

  // Smooth GSAP quickTo pointer tracking — zero React state updates per move
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    ensureGsapRegistered();

    const initial = getPointerSnapshot();
    if (initial.hasMoved) {
      gsap.set(root, { x: initial.x, y: initial.y });
    }

    const quickX = gsap.quickTo(root, "x", {
      duration: tuning.cursorInterpolationSec,
      ease: INTERACTION_CONFIG.cursor.positionEase,
    });
    const quickY = gsap.quickTo(root, "y", {
      duration: tuning.cursorInterpolationSec,
      ease: INTERACTION_CONFIG.cursor.positionEase,
    });

    const unsubscribe = subscribePointerSnapshot((snap) => {
      if (!snap.hasMoved || snap.isTouchInput) return;
      quickX(snap.x);
      quickY(snap.y);
    });

    return () => {
      unsubscribe();
      gsap.killTweensOf(root);
    };
  }, [tuning.cursorInterpolationSec]);

  // Smooth scale & opacity entrance/exit ONLY when effective visibility actually flips
  useEffect(() => {
    const bubble = bubbleRef.current;
    if (!bubble) return;

    ensureGsapRegistered();
    let lastVisible: boolean | null = null;

    const applyVisibility = (visible: boolean) => {
      if (lastVisible === visible) return;
      lastVisible = visible;
      gsap.to(bubble, {
        scale: visible ? 1 : 0,
        opacity: visible ? 1 : 0,
        duration: INTERACTION_CONFIG.cursor.scaleDuration,
        ease: INTERACTION_CONFIG.cursor.scaleEase,
        overwrite: "auto",
      });
    };

    const pointer = getPointerSnapshot();
    applyVisibility(
      shouldRenderVisible && pointer.hasMoved && pointer.isVisible && !pointer.isTouchInput
    );

    const unsubscribe = subscribePointerSnapshot((snap) => {
      applyVisibility(shouldRenderVisible && snap.hasMoved && snap.isVisible && !snap.isTouchInput);
    });

    return () => {
      unsubscribe();
    };
  }, [shouldRenderVisible]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-custom-cursor=""
      data-cursor-mode={mode}
      className="custom-cursor-root"
    >
      <div
        ref={bubbleRef}
        className="custom-cursor-bubble"
        style={{
          width: `${scaledSize}px`,
          height: `${scaledSize}px`,
          backgroundColor: spec.background,
          color: spec.foreground,
          borderColor: spec.borderColor,
        }}
      >
        {mode === "external" ? (
          <ArrowUpRight className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
        ) : label ? (
          <span className="custom-cursor-label">{label}</span>
        ) : null}
      </div>
    </div>
  );
}
