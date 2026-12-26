"use client";

import { homepageProjectPreviewConfig } from "@/config/homepage";
import { ensureGsapRegistered, gsap } from "./gsap";
import { clampPreviewToViewport } from "./pointer";

export interface PreviewFollowController {
  snapTo: (clientX: number, clientY: number) => void;
  moveTo: (clientX: number, clientY: number) => void;
  kill: () => void;
}

export interface PreviewFollowOptions {
  widthPx: number;
  heightPx: number;
  followDuration?: number;
  viewportPadding?: number;
  topSafeOffset?: number;
}

/**
 * Creates a reusable GSAP `quickTo` pointer follower for the single floating project preview.
 * Exposes `snapTo` (used on fresh `hidden -> visible` entrance so the preview never flies
 * across the screen from a distant previous coordinate) and `moveTo` (weighted lag follow).
 */
export function createPreviewFollowController(
  rootElement: HTMLElement,
  options: PreviewFollowOptions
): PreviewFollowController {
  ensureGsapRegistered();

  const {
    widthPx,
    heightPx,
    followDuration = homepageProjectPreviewConfig.followDuration,
    viewportPadding = homepageProjectPreviewConfig.viewportPadding,
    topSafeOffset = homepageProjectPreviewConfig.topSafeOffset,
  } = options;

  const quickX = gsap.quickTo(rootElement, "x", {
    duration: followDuration,
    ease: "power3.out",
  });
  const quickY = gsap.quickTo(rootElement, "y", {
    duration: followDuration,
    ease: "power3.out",
  });

  const clampPoint = (clientX: number, clientY: number) =>
    clampPreviewToViewport(clientX, clientY, widthPx, heightPx, viewportPadding, topSafeOffset);

  return {
    snapTo(clientX: number, clientY: number) {
      const clamped = clampPoint(clientX, clientY);
      // Never call gsap.killTweensOf(rootElement) here — that kills quickX/quickY's internal tweens.
      // Passing (target, target) + progress(1) snaps immediately while keeping quickTo 100% live.
      quickX(clamped.x, clamped.x);
      quickX.tween.progress(1);
      quickY(clamped.y, clamped.y);
      quickY.tween.progress(1);
    },
    moveTo(clientX: number, clientY: number) {
      const clamped = clampPoint(clientX, clientY);
      quickX(clamped.x);
      quickY(clamped.y);
    },
    kill() {
      quickX.tween.kill();
      quickY.tween.kill();
    },
  };
}

/**
 * Animates the floating preview window entrance or exit smoothly without duplicate timelines.
 */
export function animatePreviewVisibility(
  windowElement: HTMLElement,
  visible: boolean,
  options?: { enterDuration?: number; exitDuration?: number; onComplete?: () => void }
): gsap.core.Tween {
  ensureGsapRegistered();

  const enterDuration = options?.enterDuration ?? homepageProjectPreviewConfig.enterDuration;
  const exitDuration = options?.exitDuration ?? homepageProjectPreviewConfig.exitDuration;

  return gsap.to(windowElement, {
    scale: visible ? 1 : 0.82,
    opacity: visible ? 1 : 0,
    duration: visible ? enterDuration : exitDuration,
    ease: visible ? "power3.out" : "power2.in",
    overwrite: "auto",
    force3D: true,
    onComplete: options?.onComplete,
  });
}

/**
 * Transitions the vertical project preview reel to `activeIndex`.
 * - `immediate = true` snaps cleanly on fresh entrance so no previous project ever flashes.
 * - `immediate = false` slides smoothly upward/downward (`power3.inOut`) with `overwrite: "auto"`
 *   so rapid hovering between rows cancels stale transitions cleanly.
 */
export function animatePreviewReelIndex(
  reelElement: HTMLElement,
  activeIndex: number,
  options?: { immediate?: boolean; duration?: number }
): void {
  if (activeIndex < 0) return;

  ensureGsapRegistered();
  const targetYPercent = -activeIndex * 100;

  if (options?.immediate) {
    gsap.killTweensOf(reelElement);
    gsap.set(reelElement, { yPercent: targetYPercent, force3D: true });
    return;
  }

  gsap.to(reelElement, {
    yPercent: targetYPercent,
    duration: options?.duration ?? homepageProjectPreviewConfig.imageTransitionDuration,
    ease: "power3.inOut",
    overwrite: "auto",
    force3D: true,
  });
}
