"use client";

import { useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";

export function HeroEntrance({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const { isPreloaderComplete, preloaderState, motionProfile } = useAnimationContext();
  const { phase } = usePageTransition();
  const ready =
    (isPreloaderComplete || preloaderState === "exiting") &&
    (phase === "entering" || phase === "idle");
  const reduced = motionProfile === "reduced";
  useGSAP(
    () => {
      if (!ready || reduced || !root.current) return;
      ensureGsapRegistered();
      const { durations, easings } = MOTION_TOKENS;
      const timeline = gsap.timeline({
        defaults: { ease: easings.entrance, clearProps: "transform,opacity" },
      });
      if (root.current.querySelector(".experience-eyebrow"))
        timeline.from(".experience-eyebrow", { opacity: 0, y: 10, duration: 0.48 }, 0.02);
      timeline
        .from(".experience-title", { yPercent: 110, duration: durations.cinematic }, 0.08)
        .from(
          ".experience-mark",
          { opacity: 0, rotation: -12, duration: durations.cinematic },
          0.15
        )
        .from(".experience-intro", { opacity: 0, y: 16, duration: durations.slow }, 0.26);
      if (root.current.querySelector(".experience-overview"))
        timeline.from(
          ".experience-overview",
          { opacity: 0, y: 12, duration: durations.slow },
          0.32
        );
      timeline.from(
        ".experience-rule",
        { scaleX: 0, duration: 0.85, ease: easings.smoothInOut },
        0.23
      );
    },
    { scope: root, dependencies: [ready, reduced], revertOnUpdate: true }
  );
  return (
    <header className="experience-hero" ref={root}>
      {children}
    </header>
  );
}
