"use client";

import { useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap, refreshScrollTrigger, useGSAP } from "@/lib/animations";

export function StoryDisclosure({ title, children }: { title: string; children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const reduced = isReducedMotion || motionProfile === "reduced";

  useGSAP(
    () => {
      if (!body.current || reduced) return;
      ensureGsapRegistered();
      tween.current = gsap.fromTo(
        body.current,
        { opacity: 0.72, y: 7 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: "power2.out",
          paused: true,
          immediateRender: false,
          clearProps: "transform,opacity",
        }
      );
      return () => {
        tween.current = null;
      };
    },
    { scope: body, dependencies: [reduced], revertOnUpdate: true }
  );

  return (
    <details
      className="story-disclosure"
      onToggle={(event) => {
        refreshScrollTrigger();
        if (event.currentTarget.open) tween.current?.restart();
        else tween.current?.pause();
      }}
    >
      <summary>
        {title}
        <span aria-hidden="true" className="story-disclosure-icon" />
      </summary>
      <div ref={body} className="story-disclosure-content">
        {children}
      </div>
    </details>
  );
}
