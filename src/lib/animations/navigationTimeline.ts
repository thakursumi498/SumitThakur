"use client";

import { NAVIGATION_CONFIG } from "@/config/navigation";
import { ensureGsapRegistered, gsap } from "./gsap";
import { buildNavigationSideCurvePath } from "./navigation";

export interface NavigationTimelineTargets {
  backdrop: HTMLElement;
  panel: HTMLElement;
  curvePath: SVGPathElement | null;
  eyebrow: HTMLElement | null;
  dividers: HTMLElement[];
  links: HTMLElement[];
  secondary: HTMLElement[];
}

export interface NavigationTimelineOptions {
  isReducedMotion: boolean;
  isSimplified: boolean;
  /** When true, smoothly resumes from current mid-animation position instead of resetting off-screen */
  fromCurrent?: boolean;
  onComplete?: () => void;
}

/**
 * Single coordinated 7-stage GSAP timeline opening the curved navigation overlay.
 * Automatically simplifies to a crisp opacity transition under `prefers-reduced-motion`.
 */
export function createNavigationOpenTimeline(
  targets: NavigationTimelineTargets,
  options: NavigationTimelineOptions
): gsap.core.Timeline {
  ensureGsapRegistered();

  const { backdrop, panel, curvePath, eyebrow, dividers, links, secondary } = targets;
  const { isReducedMotion, isSimplified, fromCurrent = false, onComplete } = options;
  const { timings, curve } = NAVIGATION_CONFIG;

  const tl = gsap.timeline({
    onComplete,
  });

  if (isReducedMotion) {
    if (fromCurrent) {
      gsap.set(panel, { xPercent: 0 });
    } else {
      gsap.set(panel, { xPercent: 0, opacity: 0 });
      gsap.set(backdrop, { opacity: 0 });
    }
    if (curvePath) {
      curvePath.setAttribute("d", buildNavigationSideCurvePath(0));
    }
    if (eyebrow) gsap.set(eyebrow, { opacity: 1, y: 0 });
    if (dividers.length) gsap.set(dividers, { scaleX: 1, opacity: 1 });
    if (links.length) gsap.set(links, { x: 0, opacity: 1 });
    if (secondary.length) gsap.set(secondary, { y: 0, opacity: 1 });

    tl.to([backdrop, panel], {
      opacity: 1,
      duration: timings.reducedMotionFadeSec,
      ease: "power2.out",
    });
    return tl;
  }

  const startDepth = isSimplified ? curve.mobileDepth : curve.desktopDepth;
  const panelDuration = isSimplified ? timings.openDurationSec * 0.82 : timings.openDurationSec;
  const curveProxy = { depth: fromCurrent ? startDepth * 0.45 : startDepth };

  if (!fromCurrent) {
    gsap.set(backdrop, { opacity: 0 });
    gsap.set(panel, { xPercent: 100, opacity: 1 });
    if (curvePath) {
      curvePath.setAttribute("d", buildNavigationSideCurvePath(startDepth));
    }
    if (eyebrow) gsap.set(eyebrow, { opacity: 0, y: 10 });
    if (dividers.length) gsap.set(dividers, { scaleX: 0, transformOrigin: "left center" });
    if (links.length) gsap.set(links, { x: isSimplified ? 24 : 52, opacity: 0 });
    if (secondary.length) gsap.set(secondary, { y: 14, opacity: 0 });
  }

  // Stage 02: Backdrop fade + curved panel slide-in
  tl.to(
    backdrop,
    {
      opacity: 1,
      duration: timings.backdropFadeSec,
      ease: "power2.out",
    },
    0
  );

  tl.to(
    panel,
    {
      xPercent: 0,
      duration: panelDuration,
      ease: "power4.inOut",
    },
    0
  );

  if (curvePath) {
    tl.to(
      curveProxy,
      {
        depth: 0,
        duration: panelDuration,
        ease: "power3.inOut",
        onUpdate: () => {
          curvePath.setAttribute("d", buildNavigationSideCurvePath(curveProxy.depth));
        },
      },
      0.04
    );
  }

  // Stage 04: Eyebrow & hairline dividers
  if (eyebrow) {
    tl.to(
      eyebrow,
      {
        opacity: 1,
        y: 0,
        duration: 0.36,
        ease: "power3.out",
        clearProps: "transform",
      },
      0.22
    );
  }

  if (dividers.length) {
    tl.to(
      dividers,
      {
        scaleX: 1,
        duration: 0.5,
        stagger: 0.08,
        ease: "power3.inOut",
        clearProps: "transform",
      },
      0.22
    );
  }

  // Stage 05: Oversized editorial links staggered reveal
  if (links.length) {
    tl.to(
      links,
      {
        x: 0,
        opacity: 1,
        duration: 0.54,
        stagger: timings.linkStaggerSec,
        ease: "power3.out",
        clearProps: "transform",
      },
      0.2
    );
  }

  // Stage 06: Secondary Resume & Social links
  if (secondary.length) {
    tl.to(
      secondary,
      {
        y: 0,
        opacity: 1,
        duration: 0.42,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform",
      },
      0.34
    );
  }

  return tl;
}

/**
 * Single coordinated GSAP timeline closing the curved navigation overlay cleanly.
 */
export function createNavigationCloseTimeline(
  targets: NavigationTimelineTargets,
  options: NavigationTimelineOptions
): gsap.core.Timeline {
  ensureGsapRegistered();

  const { backdrop, panel, curvePath, links, secondary } = targets;
  const { isReducedMotion, isSimplified, onComplete } = options;
  const { timings, curve } = NAVIGATION_CONFIG;

  const tl = gsap.timeline({
    onComplete,
  });

  if (isReducedMotion) {
    tl.to([backdrop, panel], {
      opacity: 0,
      duration: timings.reducedMotionFadeSec * 0.85,
      ease: "power2.in",
    });
    return tl;
  }

  const exitDuration = isSimplified ? timings.closeDurationSec * 0.85 : timings.closeDurationSec;
  const peakDepth = isSimplified ? curve.mobileDepth * 0.8 : curve.desktopDepth * 0.85;
  const curveProxy = { depth: 0 };

  if (links.length) {
    tl.to(
      links,
      {
        x: isSimplified ? 16 : 34,
        opacity: 0,
        duration: 0.24,
        stagger: { each: 0.02, from: "end" },
        ease: "power2.in",
      },
      0
    );
  }

  if (secondary.length) {
    tl.to(
      secondary,
      {
        y: 10,
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
      },
      0
    );
  }

  tl.to(
    panel,
    {
      xPercent: 100,
      duration: exitDuration,
      ease: "power4.inOut",
    },
    0.05
  );

  if (curvePath) {
    tl.to(
      curveProxy,
      {
        depth: peakDepth,
        duration: exitDuration * 0.55,
        ease: "power2.out",
        onUpdate: () => {
          curvePath.setAttribute("d", buildNavigationSideCurvePath(curveProxy.depth));
        },
      },
      0.05
    );
  }

  tl.to(
    backdrop,
    {
      opacity: 0,
      duration: exitDuration * 0.78,
      ease: "power2.out",
    },
    0.08
  );

  return tl;
}
