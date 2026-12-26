"use client";

import { Pause, Play } from "lucide-react";
import { ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface HeroMotionControlProps {
  paused: boolean;
  onToggle: () => void;
  /** Optional concise visible label when used inside controls/playgrounds */
  showLabel?: boolean;
  className?: string;
}

/**
 * Minimal, keyboard-accessible WCAG 2.1 SC 2.2.2 Pause/Play control for continuous
 * decorative hero marquee motion (Prompt 12 Section 20).
 * Preserves exact marquee coordinates when toggled without resetting the loop.
 */
export function HeroMotionControl({
  paused,
  onToggle,
  showLabel = false,
  className,
}: HeroMotionControlProps) {
  const label = paused ? "Resume hero motion" : "Pause hero motion";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={paused}
      aria-label={label}
      title={label}
      className={cn(
        "hero-marquee-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)]",
        showLabel ? "w-auto gap-2 px-4" : undefined,
        className
      )}
    >
      {paused ? (
        <Play className="h-3.5 w-3.5 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      ) : (
        <Pause
          className="h-3.5 w-3.5 shrink-0"
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      )}
      {showLabel ? (
        <span className="type-meta uppercase">{paused ? "Resume" : "Pause"}</span>
      ) : null}
    </button>
  );
}
