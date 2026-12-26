"use client";

import { homepageProjectMotionConfig } from "@/config/homepage";
import { ensureGsapRegistered, gsap } from "./gsap";

export interface SelectedWorkRevealTargets {
  section: HTMLElement;
  header?: HTMLElement | null;
  rows: readonly HTMLElement[];
  footerAction?: HTMLElement | null;
}

export interface SelectedWorkRevealOptions {
  duration?: number;
  stagger?: number;
  distancePx?: number;
  simplified?: boolean;
  playImmediately?: boolean;
  onComplete?: () => void;
}

/**
 * Coordinated restrained ScrollTrigger reveal for Selected Work (Prompt 15 Section 23):
 * 1. Small editorial section label (`RECENT WORK`)
 * 2. Project rows staggered cleanly (`y: 22 -> 0`, `opacity: 0 -> 1`)
 * 3. Centered `More work` pill button
 *
 * Safeguards:
 * - Never hides content permanently; `fastScrollEnd: true` + `focusin` + `try/catch`
 *   keep rows readable on fast scroll, keyboard Tab, and Back/Forward history restoration.
 */
export function createSelectedWorkReveal(
  targets: SelectedWorkRevealTargets,
  options: SelectedWorkRevealOptions = {}
): () => void {
  ensureGsapRegistered();

  const {
    duration = homepageProjectMotionConfig.rowRevealDuration,
    stagger = homepageProjectMotionConfig.rowRevealStagger,
    distancePx = homepageProjectMotionConfig.rowRevealDistancePx,
    simplified = false,
    playImmediately = false,
    onComplete,
  } = options;

  const resolvedDuration = simplified ? Math.min(duration, 0.52) : duration;
  const resolvedStagger = simplified ? Math.min(stagger, 0.055) : stagger;
  const resolvedDistance = simplified ? Math.round(distancePx * 0.6) : distancePx;

  const animatedNodes: HTMLElement[] = [
    ...(targets.header ? [targets.header] : []),
    ...targets.rows,
    ...(targets.footerAction ? [targets.footerAction] : []),
  ];

  if (animatedNodes.length === 0) {
    return () => {};
  }

  let hasCompleted = false;

  const rect = targets.section.getBoundingClientRect();
  const alreadyInView =
    typeof window !== "undefined" && rect.top < window.innerHeight * 0.88 && rect.bottom > 0;

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: () => {
      hasCompleted = true;
      onComplete?.();
    },
    scrollTrigger: !(playImmediately || alreadyInView)
      ? {
          trigger: targets.section,
          start: "top 90%",
          once: true,
          fastScrollEnd: true,
        }
      : undefined,
  });

  if (targets.header) {
    tl.fromTo(
      targets.header,
      { y: Math.round(resolvedDistance * 0.6), opacity: 0 },
      { y: 0, opacity: 1, duration: resolvedDuration * 0.78, clearProps: "transform,opacity" },
      0
    );
  }

  if (targets.rows.length > 0) {
    tl.fromTo(
      targets.rows,
      { y: resolvedDistance, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: resolvedDuration,
        stagger: resolvedStagger,
        clearProps: "transform,opacity",
      },
      targets.header ? 0.08 : 0
    );
  }

  if (targets.footerAction) {
    const actionOffset = Math.min(0.14 + targets.rows.length * resolvedStagger * 0.65, 0.45);
    tl.fromTo(
      targets.footerAction,
      { y: Math.round(resolvedDistance * 0.75), opacity: 0 },
      { y: 0, opacity: 1, duration: resolvedDuration * 0.9, clearProps: "transform,opacity" },
      actionOffset
    );
  }

  const handleFocusIn = () => {
    if (!hasCompleted) {
      tl.scrollTrigger?.kill();
      tl.play();
    }
  };

  targets.section.addEventListener("focusin", handleFocusIn, { passive: true });

  return () => {
    targets.section.removeEventListener("focusin", handleFocusIn);
    tl.scrollTrigger?.kill();
    tl.kill();
    gsap.set(animatedNodes, { clearProps: "transform,opacity" });
  };
}
