"use client";

import { useEffect, useRef, type RefObject } from "react";
import { homepageProjectPreviewConfig } from "@/config/homepage";
import {
  createPreviewFollowController,
  getPointerSnapshot,
  subscribePointerSnapshot,
  type PreviewFollowController,
} from "@/lib/animations";

export interface UseProjectPreviewPositionOptions {
  rootRef: RefObject<HTMLDivElement | null>;
  widthPx: number;
  heightPx: number;
  enabled: boolean;
  isVisible: boolean;
  /** Explicit pointer position recorded on the row pointerenter event for instant fresh snap */
  entryPointRef: RefObject<{ x: number; y: number } | null>;
}

/**
 * Drives the floating project preview's viewport coordinates via GSAP `quickTo`
 * with zero per-frame React state updates and instant fresh-entrance snapping so the
 * preview never flies across the viewport from a stale previous pointer location.
 */
export function useProjectPreviewPosition({
  rootRef,
  widthPx,
  heightPx,
  enabled,
  isVisible,
  entryPointRef,
}: UseProjectPreviewPositionOptions): void {
  const controllerRef = useRef<PreviewFollowController | null>(null);
  const wasVisibleRef = useRef(false);

  // Mount GSAP quickTo controller & subscribe to global pointer snapshot
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) {
      wasVisibleRef.current = false;
      return;
    }

    const controller = createPreviewFollowController(root, {
      widthPx,
      heightPx,
      followDuration: homepageProjectPreviewConfig.followDuration,
      viewportPadding: homepageProjectPreviewConfig.viewportPadding,
      topSafeOffset: homepageProjectPreviewConfig.topSafeOffset,
    });
    controllerRef.current = controller;

    const initial = getPointerSnapshot();
    if (initial.hasMoved) {
      controller.snapTo(initial.x, initial.y);
    }

    const unsubscribe = subscribePointerSnapshot((snap) => {
      if (!snap.hasMoved || snap.isTouchInput) return;
      controller.moveTo(snap.x, snap.y);
    });

    return () => {
      unsubscribe();
      controller.kill();
      controllerRef.current = null;
      wasVisibleRef.current = false;
    };
  }, [rootRef, widthPx, heightPx, enabled]);

  // Snap immediately to current pointer on fresh `hidden -> visible` transitions
  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller || !enabled) {
      wasVisibleRef.current = false;
      return;
    }

    if (isVisible && !wasVisibleRef.current) {
      const entryPoint = entryPointRef.current;
      const snap = getPointerSnapshot();
      const targetX = entryPoint?.x ?? (snap.hasMoved ? snap.x : window.innerWidth / 2);
      const targetY = entryPoint?.y ?? (snap.hasMoved ? snap.y : window.innerHeight / 2);
      controller.snapTo(targetX, targetY);
    }

    wasVisibleRef.current = isVisible;
  }, [isVisible, enabled, entryPointRef]);
}
