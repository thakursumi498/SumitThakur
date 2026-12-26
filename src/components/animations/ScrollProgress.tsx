"use client";

import { useRef, type RefObject } from "react";
import { ensureGsapRegistered, gsap, ScrollTrigger, useGSAP } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface ScrollProgressProps {
  /** "document" tracks full page scroll; "section" tracks targetRef visibility progress. */
  scope?: "document" | "section";
  targetRef?: RefObject<HTMLElement | null>;
  /** Fixed viewport edge bar (optional) or inline bar inside a section container. */
  position?: "fixed-top" | "inline";
  label?: string;
  className?: string;
}

/**
 * Optional GSAP ScrollTrigger-driven progress indicator.
 * Animates GPU `scaleX` directly via ref — zero React state updates per scroll frame.
 * Never mounted globally by default; include intentionally on long case studies or playgrounds.
 */
export function ScrollProgress({
  scope = "document",
  targetRef,
  position = "inline",
  label = "Scroll progress",
  className,
}: ScrollProgressProps) {
  const barRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar) {
        return;
      }

      ensureGsapRegistered();

      const triggerEl =
        scope === "section"
          ? (targetRef?.current ?? trackRef.current?.parentElement ?? document.documentElement)
          : document.documentElement;

      const trigger = ScrollTrigger.create({
        trigger: triggerEl,
        start: scope === "section" ? "top bottom" : "top top",
        end: scope === "section" ? "bottom top" : "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          gsap.set(bar, { scaleX: self.progress });
        },
      });

      return () => {
        trigger.kill();
      };
    },
    { dependencies: [scope, targetRef] }
  );

  return (
    <div
      ref={trackRef}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      data-scroll-progress={scope}
      className={cn(
        "h-0.5 w-full overflow-hidden bg-[var(--color-border-subtle)]",
        position === "fixed-top" ? "fixed top-0 right-0 left-0 z-[var(--z-sticky)]" : "relative",
        className
      )}
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        className="h-full w-full bg-[var(--color-accent)]"
      />
    </div>
  );
}
