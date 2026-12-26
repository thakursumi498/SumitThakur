"use client";

import { forwardRef } from "react";
import { NAVIGATION_CONFIG } from "@/config/navigation";
import { buildNavigationSideCurvePath } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface NavigationCurveProps {
  className?: string;
}

/**
 * Left-edge SVG curve seamlessly attached to the full-height charcoal drawer.
 * Uses normalized 0..100 coordinates with `preserveAspectRatio="none"` and a 1px overlap
 * against `.nav-panel-frame` so fractional DPR screens never exhibit hairline seams.
 */
export const NavigationCurve = forwardRef<SVGPathElement, NavigationCurveProps>(
  function NavigationCurve({ className }, ref) {
    const { viewBoxWidth, viewBoxHeight, desktopDepth } = NAVIGATION_CONFIG.curve;

    return (
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        preserveAspectRatio="none"
        className={cn("nav-curve-svg", className)}
      >
        <path
          ref={ref}
          d={buildNavigationSideCurvePath(desktopDepth)}
          fill="var(--color-charcoal)"
        />
      </svg>
    );
  }
);
