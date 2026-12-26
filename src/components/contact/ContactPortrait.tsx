"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { contactConfig } from "@/config/contact";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";
import type { ContactPortraitData } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface ContactPortraitProps {
  portrait: ContactPortraitData | null;
  /** Decorative inline portrait next to the hero headline sets `alt=""` to avoid redundant SR noise */
  decorative?: boolean;
  disableParallax?: boolean;
  className?: string;
}

/**
 * Editorial circular portrait sourced from the centralized portfolio asset registry
 * (Phase 7.1 Section 06). Prefers an owner-approved portrait when present, falling back
 * to the registered temporary demo avatar. Uses isolated GSAP ScrollTrigger parallax on desktop.
 */
export function ContactPortrait({
  portrait,
  decorative = true,
  disableParallax = false,
  className,
}: ContactPortraitProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const { isReducedMotion, motionProfile } = useAnimationContext();

  const canParallax = !disableParallax && !isReducedMotion && motionProfile === "full";

  useGSAP(
    () => {
      const el = wrapperRef.current;
      if (!el || !canParallax) return;

      ensureGsapRegistered();
      gsap.to(el, {
        y: -contactConfig.motion.portraitParallaxPx,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: "bottom top",
          scrub: 0.75,
        },
      });
    },
    { scope: wrapperRef, dependencies: [canParallax], revertOnUpdate: true }
  );

  if (!portrait || !portrait.src || hasError) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      data-contact-portrait=""
      data-portrait-demo={portrait.isDemo ? "true" : "false"}
      aria-hidden={decorative ? "true" : undefined}
      className={cn("ct-portrait-shell", className)}
    >
      <Image
        src={portrait.src}
        alt={decorative ? "" : portrait.alt}
        fill
        priority
        quality={90}
        sizes="(max-width: 767px) 72px, 108px"
        placeholder={portrait.blurDataURL ? "blur" : undefined}
        blurDataURL={portrait.blurDataURL}
        onError={() => setHasError(true)}
        className="ct-portrait-img"
      />
    </div>
  );
}
