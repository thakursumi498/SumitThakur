"use client";

import { projectMediaConfig } from "@/config/project-media";
import { ensureGsapRegistered, gsap, SplitText } from "./gsap";

export interface CaseStudyEntranceTargets {
  title: HTMLElement;
  eyebrow?: HTMLElement | null;
  subtitle?: HTMLElement | null;
  /** Individual metadata columns (label + value reveal together, staggered) */
  metadataItems?: readonly HTMLElement[];
  externalCta?: HTMLElement | null;
}

export interface CaseStudyEntranceOptions {
  simplified?: boolean;
  onComplete?: () => void;
}

/**
 * Cinematic project hero entrance (Prompt 18 Section 7; refines Prompt 17 timeline).
 *
 * 1. Eyebrow rises in.
 * 2. Oversized `<h1>` reveals through masked responsive GSAP `SplitText` lines (`aria: "none"`).
 * 3. Optional verified subtitle.
 * 4. Metadata columns stagger in (0.08s).
 * 5. Circular external action scales into view (only when it exists).
 * The cover is NOT part of this timeline — `ProjectCover` owns its own LCP-safe scale-normalization
 * reveal. Cleans up every tween + SplitText on slug change / unmount and fails open.
 */
export function createCaseStudyEntranceTimeline(
  targets: CaseStudyEntranceTargets,
  options: CaseStudyEntranceOptions = {}
): () => void {
  ensureGsapRegistered();

  const cfg = projectMediaConfig.projectHero;
  const k = options.simplified ? 0.65 : 1;
  const shiftY = options.simplified ? 14 : 24;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;
  let hasPlayed = false;

  const secondary = [
    targets.eyebrow,
    targets.subtitle,
    ...(targets.metadataItems ?? []),
    targets.externalCta,
  ].filter((node): node is HTMLElement => Boolean(node));

  const settleAll = (lines: Element[]) => {
    if (lines.length > 0) {
      gsap.set(lines, { yPercent: 0, clearProps: "transform" });
    }
    secondary.forEach((node) => {
      gsap.set(node, { y: 0, scale: 1, opacity: 1, clearProps: "transform,opacity" });
    });
  };

  splitInstance = SplitText.create(targets.title, {
    type: "lines",
    mask: "lines",
    linesClass: "cs-split-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.kill();
      activeTimeline = null;

      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== targets.title) {
          maskEl.classList.add("cs-line-mask");
        }
      });

      if (self.lines.length === 0) return;

      if (hasPlayed) {
        settleAll(self.lines);
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: cfg.ease },
        onComplete: () => {
          hasPlayed = true;
          options.onComplete?.();
        },
      });

      if (targets.eyebrow) {
        tl.fromTo(
          targets.eyebrow,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 * k, clearProps: "transform,opacity" },
          0
        );
      }

      tl.fromTo(
        self.lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: cfg.titleRevealDuration * k,
          stagger: cfg.titleLineStagger,
          clearProps: "transform",
        },
        0.04
      );

      if (targets.subtitle) {
        tl.fromTo(
          targets.subtitle,
          { y: shiftY, opacity: 0 },
          { y: 0, opacity: 1, duration: cfg.subtitleDuration * k, clearProps: "transform,opacity" },
          0.3
        );
      }

      if (targets.metadataItems && targets.metadataItems.length > 0) {
        tl.fromTo(
          targets.metadataItems,
          { y: shiftY, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: cfg.metadataRevealDuration * k,
            stagger: cfg.metadataStagger,
            clearProps: "transform,opacity",
          },
          0.36
        );
      }

      if (targets.externalCta) {
        tl.fromTo(
          targets.externalCta,
          { scale: 0.9, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: cfg.externalActionDuration * k,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.52
        );
      }

      activeTimeline = tl;
      return tl;
    },
  });

  return () => {
    activeTimeline?.kill();
    activeTimeline = null;
    secondary.forEach((node) => {
      gsap.killTweensOf(node);
      gsap.set(node, { clearProps: "transform,opacity" });
    });
    if (splitInstance) {
      splitInstance.kill();
      splitInstance.revert();
      splitInstance = null;
    }
  };
}
