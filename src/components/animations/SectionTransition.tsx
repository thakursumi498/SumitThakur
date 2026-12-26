"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, ScrollTrigger, useGSAP } from "@/lib/animations";
import type { SurfaceTone } from "@/types";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface SectionTransitionProps {
  children: ReactNode;
  /** Starting surface tone before section crosses viewport threshold */
  fromSurface?: SurfaceTone;
  /** Target editorial surface tone when active in reading viewport */
  toSurface: SurfaceTone;
  /** ScrollTrigger threshold where surface flips cleanly (default: "top 65%") */
  triggerStart?: string;
  /** Render an editorial top hairline that scales in horizontally */
  showDivider?: boolean;
  /** Apply subtle vertical entrance to inner content alongside the surface transition */
  subtleContentEntrance?: boolean;
  id?: string;
  ariaLabelledBy?: string;
  className?: string;
}

/**
 * Isolated scroll-driven editorial surface transition (Prompt 07 Section 17).
 *
 * Updates `data-surface` directly on the section DOM node via GSAP ScrollTrigger
 * with ZERO React re-renders during scrolling. Switching `[data-surface]` atomically
 * transitions background, foreground, borders, and accents in unison so WCAG AA
 * contrast stays intact across `light`, `off-white`, `neutral`, `dark`, and `deep-dark`.
 * Renders cleanly at `toSurface` in SSR HTML and under `prefers-reduced-motion`.
 */
export function SectionTransition({
  children,
  fromSurface,
  toSurface,
  triggerStart = "top 65%",
  showDivider = false,
  subtleContentEntrance = true,
  id,
  ariaLabelledBy,
  className,
}: SectionTransitionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      if (motionProfile === "reduced") {
        section.dataset.surface = toSurface;
        return;
      }

      ensureGsapRegistered();

      if (fromSurface && fromSurface !== toSurface) {
        const rect = section.getBoundingClientRect();
        const thresholdPx = window.innerHeight * 0.65;
        section.dataset.surface = rect.top <= thresholdPx ? toSurface : fromSurface;

        ScrollTrigger.create({
          trigger: section,
          start: triggerStart,
          end: "bottom 20%",
          onEnter: () => {
            section.dataset.surface = toSurface;
          },
          onEnterBack: () => {
            section.dataset.surface = toSurface;
          },
          onLeaveBack: () => {
            section.dataset.surface = fromSurface;
          },
        });
      } else {
        section.dataset.surface = toSurface;
      }

      if (showDivider && dividerRef.current) {
        gsap.fromTo(
          dividerRef.current,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: motionProfile === "simplified" ? 0.5 : 0.8,
            ease: "power3.inOut",
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      if (subtleContentEntrance && contentRef.current) {
        const yOffset = motionProfile === "simplified" ? 16 : 28;
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: yOffset },
          {
            opacity: 1,
            y: 0,
            duration: motionProfile === "simplified" ? 0.5 : 0.78,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: section,
              start: "top 84%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      return () => {
        section.dataset.surface = toSurface;
      };
    },
    {
      scope: sectionRef,
      dependencies: [
        fromSurface,
        toSurface,
        triggerStart,
        showDivider,
        subtleContentEntrance,
        motionProfile,
      ],
      revertOnUpdate: true,
    }
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={ariaLabelledBy}
      data-surface={toSurface}
      data-section-transition={`${fromSurface ?? toSurface}-to-${toSurface}`}
      className={cn(
        "section-surface relative transition-[background-color,color,border-color] duration-500 ease-[var(--ease-standard)]",
        className
      )}
    >
      {showDivider ? (
        <div ref={dividerRef} aria-hidden="true" className="h-px w-full bg-[var(--color-border)]" />
      ) : null}
      <div ref={contentRef}>{children}</div>
    </section>
  );
}
