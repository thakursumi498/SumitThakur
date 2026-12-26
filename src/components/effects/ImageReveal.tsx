"use client";

import type { CSSProperties, ReactNode } from "react";
import { MediaReveal } from "@/components/projects/media/MediaReveal";
import type { MediaRevealMode } from "@/lib/animations";
import { isImageEffectSurfaceEnabled } from "@/lib/effects";

export interface ImageRevealProps {
  children: ReactNode;
  /** Consistent small set of editorial reveal variants (Section 18) */
  variant?: MediaRevealMode;
  trigger?: "immediate" | "scroll";
  enabled?: boolean;
  replayKey?: number;
  style?: CSSProperties;
  className?: string;
}

/**
 * Editorial masked image reveal wrapper (Phase 8.2 Section 18).
 * Delegates directly to the shared GSAP ScrollTrigger `MediaReveal` primitive so there is
 * never a duplicate ScrollTrigger engine, and respects the centralized `caseStudyReveals` kill switch.
 */
export function ImageReveal({
  children,
  variant = "clip",
  trigger = "scroll",
  enabled = true,
  replayKey = 0,
  style,
  className,
}: ImageRevealProps) {
  const effectiveEnabled = enabled && isImageEffectSurfaceEnabled("caseStudyReveals");

  return (
    <MediaReveal
      mode={variant}
      trigger={trigger}
      enabled={effectiveEnabled}
      replayKey={replayKey}
      style={style}
      className={className}
    >
      {children}
    </MediaReveal>
  );
}
