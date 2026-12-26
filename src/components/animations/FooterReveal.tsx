"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface FooterRevealProps {
  children: ReactNode;
  /** Optional curved convex boundary bridging a light section cleanly into dark charcoal */
  showTopCurve?: boolean;
  /** Color of the section immediately preceding the footer (fills the curved top lip) */
  precedingSurfaceColor?: string;
  /** Subtle parallax travel in pixels on desktop (default: 48px) */
  revealDistance?: number;
  className?: string;
}

/**
 * Reusable cinematic footer reveal pattern inspired by Dennis Snellenberg (Prompt 07 Section 18).
 *
 * Keeps the footer strictly in normal document flow (never hiding links behind fixed z-index
 * layers) so keyboard Tabbing and screen readers always navigate cleanly. On desktop (`full`
 * motion profile), scrubs a subtle upward depth emergence and gently flattens an optional
 * upper curved boundary as the footer enters the viewport.
 */
export function FooterReveal({
  children,
  showTopCurve = true,
  precedingSurfaceColor = "var(--color-off-white)",
  revealDistance = 48,
  className,
}: FooterRevealProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const curvePathRef = useRef<SVGPathElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const inner = innerRef.current;
      if (!wrapper || !inner || motionProfile === "reduced") {
        return;
      }

      ensureGsapRegistered();

      if (motionProfile === "simplified") {
        gsap.fromTo(
          inner,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: MOTION_TOKENS.easings.entrance,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: wrapper,
              start: "top 92%",
              toggleActions: "play none none none",
            },
          }
        );
        return;
      }

      // Desktop scrubbed emergence: subtle foreground lift without pinning or hiding links
      gsap.fromTo(
        inner,
        { y: -revealDistance },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrapper,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.65,
          },
        }
      );

      // Optional convex light-to-dark curved lip flattening smoothly as footer settles
      if (showTopCurve && curvePathRef.current) {
        const pathEl = curvePathRef.current;
        const curveProxy = { depth: 90 };

        gsap.to(curveProxy, {
          depth: 0,
          ease: "none",
          onUpdate: () => {
            const cy = Number(curveProxy.depth.toFixed(2));
            pathEl.setAttribute("d", `M 0 0 L 100 0 L 100 0 Q 50 ${cy} 0 0 Z`);
          },
          scrollTrigger: {
            trigger: wrapper,
            start: "top bottom",
            end: "top 35%",
            scrub: 0.5,
          },
        });
      }
    },
    {
      scope: wrapperRef,
      dependencies: [showTopCurve, revealDistance, motionProfile],
      revertOnUpdate: true,
    }
  );

  return (
    <div
      ref={wrapperRef}
      data-surface="dark"
      data-footer-reveal=""
      className={cn(
        "section-surface relative overflow-x-clip bg-[var(--color-charcoal)] text-[var(--color-white)]",
        className
      )}
    >
      {showTopCurve && motionProfile === "full" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-10 -mt-px h-14 w-full overflow-hidden md:h-20"
        >
          <svg
            viewBox="0 0 100 50"
            preserveAspectRatio="none"
            className="block h-full w-full"
            aria-hidden="true"
            focusable="false"
          >
            <path
              ref={curvePathRef}
              d="M 0 0 L 100 0 L 100 0 Q 50 90 0 0 Z"
              fill={precedingSurfaceColor}
            />
          </svg>
        </div>
      ) : null}

      <div ref={innerRef}>{children}</div>
    </div>
  );
}
