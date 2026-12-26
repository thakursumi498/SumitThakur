import { ArrowDown, ArrowRight, ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export type AnimatedArrowVariant = "diagonal-swap" | "slide" | "rotate-accordion" | "down-intent";

export interface AnimatedArrowProps {
  variant?: AnimatedArrowVariant;
  /** Used by `"rotate-accordion"` to indicate expanded visual state */
  expanded?: boolean;
  sizeClassName?: string;
  className?: string;
}

/**
 * Reusable directional icon microinteraction primitive (Phase 8.4 Section 06).
 *
 * - `"diagonal-swap"`: exiting `ArrowUpRight` glides up-right while an identical arrow enters
 *   cleanly from bottom-left on parent `.mi-arrow-trigger:hover` / `:focus-visible`.
 * - `"slide"`: subtle horizontal nudge on hover.
 * - `"rotate-accordion"`: smooth controlled rotation synced to accordion expansion.
 * - `"down-intent"`: gentle downward hover cue for scroll-anchor triggers.
 * - Strictly `aria-hidden="true"` so decorative icons never duplicate screen-reader labels.
 */
export function AnimatedArrow({
  variant = "diagonal-swap",
  expanded = false,
  sizeClassName = "h-4 w-4",
  className,
}: AnimatedArrowProps) {
  if (variant === "diagonal-swap") {
    return (
      <span
        aria-hidden="true"
        data-animated-arrow="diagonal-swap"
        className={cn("mi-arrow-swap", sizeClassName, className)}
      >
        <ArrowUpRight
          className="mi-arrow-swap-primary h-full w-full"
          strokeWidth={ICON_STROKE_WIDTH}
          focusable="false"
        />
        <ArrowUpRight
          className="mi-arrow-swap-clone h-full w-full"
          strokeWidth={ICON_STROKE_WIDTH}
          focusable="false"
        />
      </span>
    );
  }

  if (variant === "slide") {
    return (
      <span
        aria-hidden="true"
        data-animated-arrow="slide"
        className={cn("mi-arrow-slide inline-flex shrink-0 items-center justify-center", className)}
      >
        <ArrowRight className={sizeClassName} strokeWidth={ICON_STROKE_WIDTH} focusable="false" />
      </span>
    );
  }

  if (variant === "down-intent") {
    return (
      <span
        aria-hidden="true"
        data-animated-arrow="down-intent"
        className={cn("mi-arrow-down inline-flex shrink-0 items-center justify-center", className)}
      >
        <ArrowDown className={sizeClassName} strokeWidth={ICON_STROKE_WIDTH} focusable="false" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      data-animated-arrow="rotate-accordion"
      data-expanded={expanded ? "true" : "false"}
      className={cn(
        "mi-arrow-accordion inline-flex shrink-0 items-center justify-center",
        className
      )}
    >
      <ArrowDown className={sizeClassName} strokeWidth={ICON_STROKE_WIDTH} focusable="false" />
    </span>
  );
}
