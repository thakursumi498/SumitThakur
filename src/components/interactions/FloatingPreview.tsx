"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { INTERACTION_CONFIG } from "@/config/interactions";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  clampPreviewToViewport,
  ensureGsapRegistered,
  getPointerSnapshot,
  gsap,
  subscribePointerSnapshot,
} from "@/lib/animations";
import type { FloatingPreviewItem } from "@/types/interactions";
import { useCursorContext } from "./CursorProvider";

export interface FloatingPreviewProps {
  /** Ordered list of preview items mapped into a single seamless vertical reel */
  items: readonly FloatingPreviewItem[];
  /** Currently hovered item ID (`null` cleanly collapses the preview) */
  activeId: string | null;
  /** Optional custom desktop width in pixels (defaults to CursorProvider tuning / 368px) */
  widthPx?: number;
}

const DEFAULT_MATTE_PALETTE = ["#24262B", "#1F2229", "#282A2F", "#1B1D22", "#26282E", "#202226"];

/**
 * Reusable cursor-following project preview engine (Dennis Snellenberg vertical reel).
 *
 * Architectural guarantees:
 * - Single clipped preview window tracking pointer via `gsap.quickTo` with viewport edge clamping.
 * - Switching between hovered rows slides the vertical reel (`yPercent: -index * 100`) with
 *   `overwrite: "auto"` — eliminating flicker, stale image flashes, and overlapping previews.
 * - Strictly `pointer-events: none` and `aria-hidden="true"`.
 * - Disabled cleanly on touch/coarse-pointer devices and under `prefers-reduced-motion`.
 */
export function FloatingPreview({ items, activeId, widthPx }: FloatingPreviewProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const reelRef = useRef<HTMLDivElement | null>(null);

  const { capabilities, isReducedMotion } = useAnimationContext();
  const { tuning, isSuppressed } = useCursorContext();

  const isSupported = capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion;
  const resolvedWidth = widthPx ?? tuning.previewWidthPx;
  const resolvedHeight = Math.round(resolvedWidth / INTERACTION_CONFIG.preview.aspectRatio);

  const activeIndex = activeId ? items.findIndex((item) => item.id === activeId) : -1;
  const isVisible = isSupported && !isSuppressed && activeIndex >= 0;

  // Smooth GSAP quickTo pointer tracking with safe viewport edge clamping
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !isSupported) return;

    ensureGsapRegistered();

    const snap = getPointerSnapshot();
    if (snap.hasMoved) {
      const clamped = clampPreviewToViewport(
        snap.x,
        snap.y,
        resolvedWidth,
        resolvedHeight,
        INTERACTION_CONFIG.preview.viewportMarginPx,
        INTERACTION_CONFIG.preview.topSafeOffsetPx
      );
      gsap.set(root, { x: clamped.x, y: clamped.y });
    }

    const quickX = gsap.quickTo(root, "x", {
      duration: INTERACTION_CONFIG.preview.followDuration,
      ease: "power3.out",
    });
    const quickY = gsap.quickTo(root, "y", {
      duration: INTERACTION_CONFIG.preview.followDuration,
      ease: "power3.out",
    });

    const unsubscribe = subscribePointerSnapshot((nextSnap) => {
      if (!nextSnap.hasMoved || nextSnap.isTouchInput) return;
      const clamped = clampPreviewToViewport(
        nextSnap.x,
        nextSnap.y,
        resolvedWidth,
        resolvedHeight,
        INTERACTION_CONFIG.preview.viewportMarginPx,
        INTERACTION_CONFIG.preview.topSafeOffsetPx
      );
      quickX(clamped.x);
      quickY(clamped.y);
    });

    return () => {
      unsubscribe();
      gsap.killTweensOf(root);
    };
  }, [isSupported, resolvedWidth, resolvedHeight]);

  // Scale + opacity entrance/exit
  useEffect(() => {
    const win = windowRef.current;
    if (!win || !isSupported) return;

    ensureGsapRegistered();

    gsap.to(win, {
      scale: isVisible ? 1 : 0.84,
      opacity: isVisible ? 1 : 0,
      duration: INTERACTION_CONFIG.preview.scaleDuration,
      ease: isVisible ? "power3.out" : "power2.in",
      overwrite: "auto",
    });
  }, [isVisible, isSupported]);

  // Smooth vertical reel transition across project rows (cancels stale swaps automatically)
  useEffect(() => {
    const reel = reelRef.current;
    if (!reel || !isSupported || activeIndex < 0) return;

    ensureGsapRegistered();

    gsap.to(reel, {
      yPercent: -activeIndex * 100,
      duration: INTERACTION_CONFIG.preview.slideDuration,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, [activeIndex, isSupported]);

  if (!isSupported || items.length === 0) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-floating-preview=""
      data-preview-visible={isVisible ? "true" : "false"}
      className="floating-preview-root"
    >
      <div
        ref={windowRef}
        className="floating-preview-window"
        style={{ width: `${resolvedWidth}px`, height: `${resolvedHeight}px` }}
      >
        <div ref={reelRef} className="h-full w-full">
          {items.map((item, idx) => {
            const matteBg =
              item.accentBg ?? DEFAULT_MATTE_PALETTE[idx % DEFAULT_MATTE_PALETTE.length];

            return (
              <div
                key={item.id}
                className="flex h-full w-full flex-col justify-between p-6 text-[var(--color-white)]"
                style={{ backgroundColor: matteBg }}
              >
                {item.imageSrc ? (
                  <div className="relative h-full w-full overflow-hidden">
                    <Image
                      src={item.imageSrc}
                      alt={item.alt}
                      fill
                      sizes={`${resolvedWidth}px`}
                      unoptimized={item.imageSrc.startsWith("data:")}
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <span className="type-meta text-[var(--color-muted-light-text)]">
                        {item.placeholderLabel ?? "SAMPLE PREVIEW"}
                      </span>
                      <span className="type-meta text-[var(--color-muted-light-text)] tabular-nums">
                        {String(idx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="my-auto border border-dashed border-white/20 px-5 py-7 text-center">
                      <p className="type-heading-md text-[var(--color-white)]">{item.title}</p>
                      <p className="type-caption mt-1 text-[var(--color-muted-light-text)]">
                        {item.category}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[var(--color-muted-light-text)]">
                      <span className="type-caption">Development preview slot</span>
                      <span className="type-meta">4:3</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
