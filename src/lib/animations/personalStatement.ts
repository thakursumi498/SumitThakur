"use client";

import { biographyConfig } from "@/config/biography";
import { ensureGsapRegistered, gsap, SplitText } from "./gsap";

export interface PersonalStatementEmphasisOptions {
  theme: "light" | "dark";
  enableScrollEmphasis?: boolean;
  simplified?: boolean;
}

/**
 * WCAG-safe scroll-driven editorial statement line emphasis (Prompt 22 Section 39).
 *
 * - Never pins the page or adds artificial `200vh` scroll voids.
 * - Uses GSAP 3.15 `SplitText` (`type: "lines"`, `aria: "none"`) so screen readers
 *   announce the statement once cleanly (avoiding duplicate ghost-span output).
 * - Preserves WCAG AA/AAA readability even at 0% scroll progress:
 *     * Dark `#1C1D20` band: `#A4A7AD` (7.1:1 AAA) -> `#FFFFFF` (16.9:1 AAA)
 *     * Light `#FFFFFF` band: `#66686B` (5.55:1 AA) -> `#1C1D20` (16.9:1 AAA)
 */
export function createPersonalStatementEmphasis(
  statementElement: HTMLElement,
  options: PersonalStatementEmphasisOptions
): () => void {
  ensureGsapRegistered();

  const fromColor = options.theme === "dark" ? "#A4A7AD" : "#66686B";
  const toColor = options.theme === "dark" ? "#FFFFFF" : "#1C1D20";
  const scrub = biographyConfig.animation.statementScrub;
  const useScrub = Boolean(options.enableScrollEmphasis) && !options.simplified;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;

  splitInstance = SplitText.create(statementElement, {
    type: "lines",
    mask: useScrub ? undefined : "lines",
    linesClass: "bio-statement-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.scrollTrigger?.kill();
      activeTimeline?.kill();
      activeTimeline = null;

      if (self.lines.length === 0) return;

      if (useScrub) {
        // Initialize every line uniformly at accessible muted ink so illumination progresses top-to-bottom
        gsap.set(self.lines, { color: fromColor });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: statementElement,
            start: "top 82%",
            end: "bottom 48%",
            scrub,
            invalidateOnRefresh: true,
          },
        });

        tl.to(self.lines, {
          color: toColor,
          duration: 0.45,
          stagger: 0.16,
          ease: "none",
        });

        activeTimeline = tl;
        return tl;
      }

      // Simplified / non-scrub fallback: restrained masked upward entrance once
      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== statementElement) {
          maskEl.classList.add("bio-line-mask");
        }
      });

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: statementElement,
          start: "top 84%",
          once: true,
          fastScrollEnd: true,
        },
      });

      tl.fromTo(
        self.lines,
        { yPercent: 106 },
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.08,
          clearProps: "transform",
        }
      );

      activeTimeline = tl;
      return tl;
    },
  });

  return () => {
    activeTimeline?.scrollTrigger?.kill();
    activeTimeline?.kill();
    activeTimeline = null;
    if (splitInstance) {
      splitInstance.kill();
      splitInstance.revert();
      splitInstance = null;
    }
    gsap.set(statementElement, { clearProps: "color,transform" });
  };
}
