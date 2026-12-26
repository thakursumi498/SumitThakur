"use client";

import type { ReactNode, RefObject } from "react";
import { preloaderConfig } from "@/config/preloader";
import { buildCurvedOverlayPath, type CurvedOverlayEdge } from "@/lib/animations/preloader";
import { cn } from "@/lib/utils";

export interface CurvedOverlayProps {
  /** Content centered inside the viewport region of the overlay curtain */
  children?: ReactNode;
  /** Which horizontal edge carries the quadratic Bezier curve (default: "bottom") */
  edge?: CurvedOverlayEdge;
  /** Initial curve depth in normalized viewBox units (0 = flat edge) */
  initialDepth?: number;
  /** Curtain fill color (default: Charcoal #1C1D20 token) */
  fill?: string;
  /** Standardized stacking layer CSS value (default: --z-preloader = 100) */
  zIndex?: string | number;
  /** Applies GPU compositing hint strictly while actively animating */
  animating?: boolean;
  /** Ref to the outer viewport-locked shell (for opacity-only reduced-motion transitions) */
  shellRef?: RefObject<HTMLDivElement | null>;
  /** Ref to the translating inner curtain wrapper */
  curtainRef?: RefObject<HTMLDivElement | null>;
  /** Ref to the unified SVG <path> animated during curved exits/entrances */
  pathRef?: RefObject<SVGPathElement | null>;
  /** Ref to the centered content container */
  contentRef?: RefObject<HTMLDivElement | null>;
  /** Optional ARIA role for outer shell */
  role?: string;
  /** Accessible description for assistive tech */
  ariaLabel?: string;
  /** Additional classes on the outer shell */
  className?: string;
}

/**
 * Isolated, reusable fullscreen SVG curved curtain.
 *
 * Uses a single continuous SVG `<path>` covering both the viewport body and the
 * curved edge skirt inside a viewport-locked `100dvh` overflow-hidden shell so
 * there are never subpixel seams between a box body and a separate SVG arc,
 * never edge gaps at fractional DPRs, and never horizontal/vertical overflow.
 *
 * Designed for direct reuse by the Prompt 08 global curved page transition system.
 */
export function CurvedOverlay({
  children,
  edge = "bottom",
  initialDepth = preloaderConfig.curve.desktopDepth,
  fill = "var(--color-charcoal)",
  zIndex = "var(--z-preloader)",
  animating = false,
  shellRef,
  curtainRef,
  pathRef,
  contentRef,
  role,
  ariaLabel,
  className,
}: CurvedOverlayProps) {
  const { viewBoxWidth, bodyHeight, extraHeight } = preloaderConfig.curve;
  const totalViewBoxHeight = bodyHeight + extraHeight;
  const initialPath = buildCurvedOverlayPath(initialDepth, edge, preloaderConfig.curve);

  return (
    <div
      ref={shellRef}
      role={role}
      aria-label={ariaLabel}
      data-curved-overlay=""
      data-edge={edge}
      className={cn("curved-overlay-shell", className)}
      style={{ zIndex }}
    >
      <div
        ref={curtainRef}
        data-curved-curtain=""
        data-animating={animating ? "true" : "false"}
        className="curved-overlay-curtain"
      >
        <svg
          className="curved-overlay-svg"
          data-edge={edge}
          viewBox={`0 0 ${viewBoxWidth} ${totalViewBoxHeight}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path ref={pathRef} d={initialPath} fill={fill} />
        </svg>

        <div ref={contentRef} className="curved-overlay-content">
          {children}
        </div>
      </div>
    </div>
  );
}
