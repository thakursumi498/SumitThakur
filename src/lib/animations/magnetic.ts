"use client";

import { MAGNETIC_PRESETS } from "@/config/interactions";
import { ensureGsapRegistered, gsap } from "./gsap";
import type { MagneticPresetName } from "@/types/interactions";

export interface MagneticAttachOptions {
  preset?: MagneticPresetName;
  outerStrength?: number;
  innerStrength?: number;
  maxOffsetPx?: number;
  followDuration?: number;
  returnDuration?: number;
  returnEase?: string;
  strengthMultiplier?: number;
  disabled?: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Attaches smooth GSAP `quickTo` magnetic physics to a visual wrapper while
 * keeping the outer hit element stationary (preventing hit-box edge flicker
 * and layout shifts). Caches bounding rect on `pointerenter` rather than
 * calling `getBoundingClientRect()` on every pointer frame.
 */
export function attachMagneticEffect(
  hitElement: HTMLElement,
  visualElement: HTMLElement,
  innerElement: HTMLElement | null,
  options: MagneticAttachOptions = {}
): () => void {
  if (options.disabled || typeof window === "undefined") {
    return () => {};
  }

  ensureGsapRegistered();

  const presetSpec = MAGNETIC_PRESETS[options.preset ?? "standard"];
  const mult = options.strengthMultiplier ?? 1;
  const outerStrength = (options.outerStrength ?? presetSpec.outerStrength) * mult;
  const innerStrength = (options.innerStrength ?? presetSpec.innerStrength) * mult;
  const maxOffset = (options.maxOffsetPx ?? presetSpec.maxOffsetPx) * mult;
  const followDuration = options.followDuration ?? presetSpec.followDuration;
  const returnDuration = options.returnDuration ?? presetSpec.returnDuration;
  const returnEase = options.returnEase ?? presetSpec.returnEase;

  const createQuickSetters = () => ({
    outerX: gsap.quickTo(visualElement, "x", { duration: followDuration, ease: "power3.out" }),
    outerY: gsap.quickTo(visualElement, "y", { duration: followDuration, ease: "power3.out" }),
    innerX: innerElement
      ? gsap.quickTo(innerElement, "x", { duration: followDuration * 0.9, ease: "power3.out" })
      : null,
    innerY: innerElement
      ? gsap.quickTo(innerElement, "y", { duration: followDuration * 0.9, ease: "power3.out" })
      : null,
  });

  let quick = createQuickSetters();
  let needsRebind = false;
  let cachedRect: DOMRect | null = null;
  let isHovered = false;

  const ensureLiveQuickSetters = () => {
    if (!needsRebind) return;
    gsap.killTweensOf(visualElement);
    if (innerElement) gsap.killTweensOf(innerElement);
    quick = createQuickSetters();
    needsRebind = false;
  };

  const invalidateRect = () => {
    cachedRect = null;
  };

  const resetPosition = (immediate = false) => {
    isHovered = false;
    cachedRect = null;

    // Kill quickTo tweens cleanly before spring return or unmount reset so GSAP never logs
    // "x/y not eligible for reset" warnings on subsequent hover cycles.
    quick.outerX.tween.kill();
    quick.outerY.tween.kill();
    quick.innerX?.tween.kill();
    quick.innerY?.tween.kill();
    needsRebind = true;

    if (immediate) {
      gsap.killTweensOf(visualElement);
      gsap.set(visualElement, { x: 0, y: 0, clearProps: "transform" });
      if (innerElement) {
        gsap.killTweensOf(innerElement);
        gsap.set(innerElement, { x: 0, y: 0, clearProps: "transform" });
      }
      return;
    }

    gsap.to(visualElement, {
      x: 0,
      y: 0,
      duration: returnDuration,
      ease: returnEase,
      overwrite: "auto",
    });

    if (innerElement) {
      gsap.to(innerElement, {
        x: 0,
        y: 0,
        duration: returnDuration * 0.85,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    isHovered = true;
    cachedRect = hitElement.getBoundingClientRect();
    ensureLiveQuickSetters();
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") {
      if (isHovered) resetPosition(true);
      return;
    }

    ensureLiveQuickSetters();

    if (!cachedRect) {
      cachedRect = hitElement.getBoundingClientRect();
    }

    const centerX = cachedRect.left + cachedRect.width / 2;
    const centerY = cachedRect.top + cachedRect.height / 2;
    const relX = event.clientX - centerX;
    const relY = event.clientY - centerY;

    const outerX = clamp(relX * outerStrength, -maxOffset, maxOffset);
    const outerY = clamp(relY * outerStrength, -maxOffset, maxOffset);

    quick.outerX(outerX);
    quick.outerY(outerY);

    if (quick.innerX && quick.innerY) {
      const innerMax = maxOffset * 0.55;
      quick.innerX(clamp(relX * innerStrength, -innerMax, innerMax));
      quick.innerY(clamp(relY * innerStrength, -innerMax, innerMax));
    }
  };

  const handlePointerLeave = () => {
    resetPosition(false);
  };

  hitElement.addEventListener("pointerenter", handlePointerEnter, { passive: true });
  hitElement.addEventListener("pointermove", handlePointerMove, { passive: true });
  hitElement.addEventListener("pointerleave", handlePointerLeave, { passive: true });
  window.addEventListener("scroll", invalidateRect, { passive: true });
  window.addEventListener("resize", invalidateRect, { passive: true });

  return () => {
    hitElement.removeEventListener("pointerenter", handlePointerEnter);
    hitElement.removeEventListener("pointermove", handlePointerMove);
    hitElement.removeEventListener("pointerleave", handlePointerLeave);
    window.removeEventListener("scroll", invalidateRect);
    window.removeEventListener("resize", invalidateRect);
    resetPosition(true);
  };
}
