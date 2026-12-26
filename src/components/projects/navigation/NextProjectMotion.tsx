"use client";

import { useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { projectNavigationConfig } from "@/config/project-navigation";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ensureGsapRegistered, gsap, refreshScrollTrigger, useGSAP } from "@/lib/animations/gsap";

const { minDesktopWidth, initialScale, scrub } = projectNavigationConfig.preview;

export function NextProjectMotion({
  children,
  disabled,
}: {
  children: ReactNode;
  disabled: boolean;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const { isReducedMotion, capabilities } = useAnimationContext();
  const isWide = useMediaQuery(`(min-width: ${minDesktopWidth}px)`);
  const animated = !disabled && !isReducedMotion;
  const canExpand = animated && isWide && capabilities.hasFinePointer && capabilities.canHover;

  useGSAP(
    () => {
      const root = scope.current;
      if (!root || !animated) return;
      ensureGsapRegistered();

      const divider = root.querySelector<HTMLElement>("[data-next-divider]");
      let observer: IntersectionObserver | undefined;
      if (divider && "IntersectionObserver" in window) {
        const reveal = gsap.fromTo(
          divider,
          { scaleX: 0.38 },
          {
            scaleX: 1,
            duration: 0.82,
            ease: "power3.inOut",
            immediateRender: false,
            paused: true,
            clearProps: "transform",
          }
        );
        observer = new IntersectionObserver(([entry]) => {
          if (!entry?.isIntersecting) return;
          observer?.disconnect();
          reveal.play();
        });
        observer.observe(divider);
      }

      const stage = root.querySelector<HTMLElement>("[data-next-preview]");
      const expansion = stage?.querySelector<HTMLElement>("[data-next-expansion]");
      if (stage && expansion && canExpand) {
        gsap.fromTo(
          expansion,
          { scale: initialScale },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top 98%",
              end: "top 32%",
              scrub,
            },
          }
        );
        refreshScrollTrigger();
      }

      return () => observer?.disconnect();
    },
    { scope, dependencies: [animated, canExpand], revertOnUpdate: true }
  );

  return (
    <div className="pn-content" ref={scope}>
      {children}
    </div>
  );
}
