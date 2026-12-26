"use client";

import { projectMediaConfig } from "@/config/project-media";
import { gsap } from "./gsap";

/**
 * Lightbox entrance/exit (Prompt 18 Section 33): backdrop (dialog) fades while the stage scales
 * `0.96 -> 1`. Returns a cancel function. Callbacks always fire so the viewer can never get stuck.
 */
export function animateLightboxIn(dialog: HTMLElement, stage: HTMLElement | null): () => void {
  const cfg = projectMediaConfig.lightbox;
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.fromTo(
    dialog,
    { opacity: 0 },
    { opacity: 1, duration: cfg.enterDuration, clearProps: "opacity" },
    0
  );
  if (stage) {
    tl.fromTo(
      stage,
      { scale: cfg.enterScale, opacity: 0 },
      { scale: 1, opacity: 1, duration: cfg.enterDuration, clearProps: "transform,opacity" },
      0.04
    );
  }
  return () => {
    tl.kill();
    gsap.set([dialog, stage].filter(Boolean) as HTMLElement[], { clearProps: "opacity,transform" });
  };
}

export function animateLightboxOut(
  dialog: HTMLElement,
  stage: HTMLElement | null,
  onDone: () => void
): () => void {
  const cfg = projectMediaConfig.lightbox;
  const tl = gsap.timeline({ defaults: { ease: "power2.in" }, onComplete: onDone });
  if (stage) {
    tl.to(stage, { scale: cfg.exitScale, opacity: 0, duration: cfg.exitDuration }, 0);
  }
  tl.to(dialog, { opacity: 0, duration: cfg.exitDuration }, 0);
  return () => {
    tl.kill();
  };
}
