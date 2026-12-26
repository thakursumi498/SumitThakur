"use client";

import { useRef, type ReactNode } from "react";
import { useMediaParallax } from "@/hooks/useMediaParallax";
import { cn } from "@/lib/utils";

export interface ParallaxMediaProps {
  children: ReactNode;
  enabled?: boolean;
  /** Natural media aspect ratio (width / height) so travel never exceeds real image overscan */
  naturalAspect?: number;
  maxTravelPx?: number;
  className?: string;
}

/**
 * Overscan-safe parallax wrapper: an overflow-hidden measured frame (`.pm-parallax`) containing a
 * translating layer (`.pm-parallax-layer`) that is extended by the computed safe travel on both
 * sides. Parallax is automatically disabled when the image lacks safe overscan.
 */
export function ParallaxMedia({
  children,
  enabled = true,
  naturalAspect,
  maxTravelPx,
  className,
}: ParallaxMediaProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);

  useMediaParallax(wrapperRef, layerRef, { enabled, naturalAspect, maxTravelPx });

  return (
    <div ref={wrapperRef} data-media-parallax="" className={cn("pm-parallax", className)}>
      <div ref={layerRef} className="pm-parallax-layer">
        {children}
      </div>
    </div>
  );
}
