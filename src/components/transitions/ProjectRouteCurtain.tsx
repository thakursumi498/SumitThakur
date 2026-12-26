"use client";

import { useLayoutEffect, useRef } from "react";
import { CurvedOverlay } from "@/components/animations/preloader";
import { projectTransitionConfig as motion } from "@/config/project-navigation";
import { ensureGsapRegistered, gsap, MOTION_TOKENS } from "@/lib/animations";
import { buildCurvedOverlayPath } from "@/lib/animations/preloader";

export function ProjectRouteCurtain({
  phase,
  title,
  onCovered,
  onFinish,
}: {
  phase: "exiting" | "covered" | "entering";
  title: string;
  onCovered: () => void;
  onFinish: () => void;
}) {
  const curtain = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const label = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const panel = curtain.current;
    const shape = path.current;
    const heading = label.current;
    if (!panel || !shape || !heading || phase === "covered") return;

    const covering = phase === "exiting";
    ensureGsapRegistered();
    const context = gsap.context(() => {
      const edge = { depth: covering ? motion.curveDepth : 0 };
      shape.setAttribute("d", buildCurvedOverlayPath(edge.depth));
      gsap.set(panel, { yPercent: covering ? -120 : 0 });
      gsap.set(heading, { opacity: covering ? 0 : 1, y: covering ? 14 : 0 });

      const duration = covering ? motion.coverDuration : motion.uncoverDuration;
      const timeline = gsap.timeline({ onComplete: covering ? onCovered : onFinish });
      timeline
        .to(panel, { yPercent: covering ? 0 : -120, duration, ease: motion.ease }, 0)
        .to(
          edge,
          {
            depth: covering ? 0 : motion.curveDepth,
            duration,
            ease: motion.ease,
            onUpdate: () => {
              shape.setAttribute("d", buildCurvedOverlayPath(edge.depth));
            },
          },
          0
        )
        .to(
          heading,
          {
            opacity: covering ? 1 : 0,
            y: covering ? 0 : -12,
            duration: motion.titleDuration,
            ease: MOTION_TOKENS.easings.standard,
          },
          covering ? duration - motion.titleDuration : 0
        );
    }, panel);

    return () => context.revert();
  }, [phase, onCovered, onFinish]);

  return (
    <div data-project-route-curtain={phase} aria-hidden="true">
      <CurvedOverlay
        curtainRef={curtain}
        pathRef={path}
        initialDepth={0}
        zIndex="var(--z-transition)"
        animating={phase !== "covered"}
      >
        <p className="project-route-curtain-title" ref={label}>
          {title}
        </p>
      </CurvedOverlay>
    </div>
  );
}
