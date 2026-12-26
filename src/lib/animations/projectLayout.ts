"use client";

import { workConfig } from "@/config/work";
import type { WorkViewMode } from "@/types";
import { ensureFlipRegistered, Flip } from "./flip";
import { gsap } from "./gsap";
import {
  clearWorkItemInlineStyles,
  stabilizeArchiveScrollAfterTransition,
  WORK_FLIP_SELECTOR,
} from "./projectFiltering";

export interface AnimateViewLayoutSwitchOptions {
  nextView: WorkViewMode;
  duration?: number;
  simplified?: boolean;
  onComplete?: () => void;
}

/**
 * Coordinates List <-> Grid layout switching on the single unified project archive
 * (Prompt 16 Sections 28–30):
 * - Uses GSAP Flip (`simple: true`) to smoothly translate shared project elements across
 *   single-column List and two-column Grid positions without distorting typography.
 * - Simultaneously reveals newly visible 4:3 grid imagery (List -> Grid) or cleanly settles
 *   row typography (Grid -> List).
 * - Cleans up all inline styles & refreshes Lenis/ScrollTrigger upon completion.
 */
export function animateProjectViewSwitch(
  container: HTMLElement,
  previousState: Flip.FlipState | null,
  options: AnimateViewLayoutSwitchOptions
): gsap.core.Timeline | null {
  ensureFlipRegistered();

  const items = Array.from(container.querySelectorAll<HTMLElement>(WORK_FLIP_SELECTOR));
  if (items.length === 0) {
    stabilizeArchiveScrollAfterTransition();
    options.onComplete?.();
    return null;
  }

  const duration = options.simplified
    ? Math.min(options.duration ?? workConfig.motion.viewTransitionDuration, 0.42)
    : (options.duration ?? workConfig.motion.viewTransitionDuration);

  const master = gsap.timeline({
    onComplete: () => {
      clearWorkItemInlineStyles(container);
      stabilizeArchiveScrollAfterTransition();
      options.onComplete?.();
    },
  });

  if (previousState) {
    const flipTl = Flip.from(previousState, {
      targets: items,
      duration,
      ease: "power3.inOut",
      stagger: 0.03,
      simple: true,
      prune: true,
    });
    master.add(flipTl, 0);
  }

  if (options.nextView === "grid") {
    const mediaFrames = Array.from(
      container.querySelectorAll<HTMLElement>("[data-work-grid-media]")
    );
    if (mediaFrames.length > 0) {
      master.fromTo(
        mediaFrames,
        { opacity: 0, y: 16, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: Math.min(duration * 0.88, 0.58),
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.04
      );
    }
  } else {
    const rows = Array.from(container.querySelectorAll<HTMLElement>("[data-work-row-content]"));
    if (rows.length > 0) {
      master.fromTo(
        rows,
        { opacity: 0.35 },
        {
          opacity: 1,
          duration: Math.min(duration * 0.72, 0.46),
          stagger: 0.025,
          ease: "power3.out",
          clearProps: "opacity",
        },
        0.05
      );
    }
  }

  return master;
}
