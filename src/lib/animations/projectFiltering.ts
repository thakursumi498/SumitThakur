"use client";

import { workConfig } from "@/config/work";
import { ensureFlipRegistered, Flip } from "./flip";
import { gsap, refreshScrollTrigger } from "./gsap";
import { getGlobalLenis, getScrollPosition, scrollToPosition } from "./scroll";

export const WORK_FLIP_SELECTOR = "[data-flip-id]";

/**
 * Safely clears residual Flip/transition inline styles so rapid filter or view clicks
 * never accumulate skewed inline `transform`, `width`, or `opacity` values.
 */
export function clearWorkItemInlineStyles(container: HTMLElement): void {
  const items = container.querySelectorAll<HTMLElement>(WORK_FLIP_SELECTOR);
  if (items.length === 0) return;

  gsap.killTweensOf(items);
  gsap.set(items, { clearProps: "transform,opacity,width,height,left,top,position" });

  const mediaFrames = container.querySelectorAll<HTMLElement>("[data-work-grid-media]");
  if (mediaFrames.length > 0) {
    gsap.killTweensOf(mediaFrames);
    gsap.set(mediaFrames, { clearProps: "transform,opacity" });
  }
}

/**
 * Captures the current project archive geometry via GSAP Flip before React commits
 * a category filter change or List <-> Grid layout switch.
 */
export function captureProjectLayoutState(container: HTMLElement): Flip.FlipState | null {
  if (typeof window === "undefined") return null;

  ensureFlipRegistered();
  clearWorkItemInlineStyles(container);

  const items = container.querySelectorAll<HTMLElement>(WORK_FLIP_SELECTOR);
  if (items.length === 0) return null;

  return Flip.getState(items, { simple: true });
}

/**
 * Keeps Lenis & ScrollTrigger measurements accurate after archive height changes
 * and gently clamps scroll position only if the document became shorter than current `scrollY`.
 */
export function stabilizeArchiveScrollAfterTransition(): void {
  if (typeof window === "undefined") return;

  const lenis = getGlobalLenis();
  lenis?.resize();

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const currentScroll = getScrollPosition();
  if (currentScroll > maxScroll + 4) {
    scrollToPosition(maxScroll, { immediate: true });
  }

  refreshScrollTrigger();
}

export interface AnimateFilteredProjectsOptions {
  duration?: number;
  simplified?: boolean;
  onComplete?: () => void;
}

/**
 * Runs GSAP `Flip.from()` after a category filter update:
 * - Repositioned items glide smoothly to their new slots (`simple: true` avoids text warping).
 * - Newly matching items enter cleanly upward (`y: 22 -> 0`, `opacity: 0 -> 1`).
 * - Refreshes Lenis & ScrollTrigger once layout settles.
 */
export function animateFilteredProjects(
  container: HTMLElement,
  previousState: Flip.FlipState | null,
  options: AnimateFilteredProjectsOptions = {}
): gsap.core.Timeline | null {
  ensureFlipRegistered();

  const items = Array.from(container.querySelectorAll<HTMLElement>(WORK_FLIP_SELECTOR));
  if (items.length === 0) {
    stabilizeArchiveScrollAfterTransition();
    options.onComplete?.();
    return null;
  }

  const duration = options.simplified
    ? Math.min(options.duration ?? workConfig.motion.filterDuration, 0.38)
    : (options.duration ?? workConfig.motion.filterDuration);

  if (!previousState) {
    const fallbackTl = gsap.timeline({
      onComplete: () => {
        clearWorkItemInlineStyles(container);
        stabilizeArchiveScrollAfterTransition();
        options.onComplete?.();
      },
    });

    fallbackTl.fromTo(
      items,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration,
        stagger: workConfig.motion.projectRevealStagger,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );

    return fallbackTl;
  }

  return Flip.from(previousState, {
    targets: items,
    duration,
    ease: "power3.inOut",
    stagger: 0.032,
    simple: true,
    prune: true,
    onEnter: (elements) =>
      gsap.fromTo(
        elements,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: Math.min(duration * 0.92, 0.52),
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      ),
    onComplete: () => {
      clearWorkItemInlineStyles(container);
      stabilizeArchiveScrollAfterTransition();
      options.onComplete?.();
    },
  });
}
