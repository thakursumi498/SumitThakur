"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useMediaReveal } from "@/hooks/useMediaReveal";
import type { MediaRevealMode } from "@/lib/animations";
import { isImageEffectSurfaceEnabled } from "@/lib/effects/effect-config";
import { cn } from "@/lib/utils";

export interface MediaRevealProps {
  children: ReactNode;
  mode?: MediaRevealMode;
  trigger?: "immediate" | "scroll";
  enabled?: boolean;
  replayKey?: number;
  style?: CSSProperties;
  className?: string;
}

/**
 * Masked media reveal wrapper. `root` owns the clip-path, `inner` owns the scale normalization —
 * parallax (`y`) and hover (`img` scale) live on separate descendants so nothing overwrites anything.
 * SSR renders `data-reveal-state="pending"`; CSS fail-opens after ~2.6s if JS never hydrates, and
 * the hook settles instantly under reduced motion.
 */
export function MediaReveal({
  children,
  mode = "clip",
  trigger = "scroll",
  enabled = true,
  replayKey = 0,
  style,
  className,
}: MediaRevealProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const effectiveEnabled = enabled && isImageEffectSurfaceEnabled("caseStudyReveals");

  useMediaReveal(rootRef, innerRef, { mode, trigger, enabled: effectiveEnabled, replayKey });

  return (
    <div
      ref={rootRef}
      data-media-reveal=""
      data-reveal-mode={mode}
      data-reveal-state={effectiveEnabled ? "pending" : "done"}
      style={style}
      className={cn("pm-frame", className)}
    >
      <div ref={innerRef} className="pm-reveal-inner">
        {children}
      </div>
    </div>
  );
}
