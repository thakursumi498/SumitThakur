"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { MediaReveal } from "@/components/projects/media/MediaReveal";
import { useEditorialMediaAnimation } from "@/hooks/useEditorialMediaAnimation";
import type { BiographyMedia, EditorialImageAspectRatio } from "@/types/biography";
import { cn } from "@/lib/utils";
import { EditorialImageCaption } from "./EditorialImageCaption";

const ASPECT_RATIO_CSS: Record<EditorialImageAspectRatio, string> = {
  "4:5": "4 / 5",
  "3:4": "3 / 4",
  "4:3": "4 / 3",
  "3:2": "3 / 2",
  "16:10": "16 / 10",
};

export interface EditorialImageProps {
  media: BiographyMedia | null;
  sizes?: string;
  fullWidth?: boolean;
  disableMotion?: boolean;
  disableParallax?: boolean;
  revealTrigger?: "immediate" | "scroll";
  className?: string;
  frameClassName?: string;
}

/**
 * Reusable long-form editorial photograph component (Prompt 22 Sections 29, 33–34, 59).
 *
 * Strictly isolates transform ownership:
 *   EditorialImageLayout (<figure>)
 *     -> ImageRevealMask (MediaReveal clip-path & initial scale 1.05 -> 1)
 *       -> ImageParallaxLayer (useEditorialMediaAnimation overscan-clamped ScrollTrigger y)
 *         -> OptimizedImage (Next.js <Image fill /> with responsive sizes & error recovery)
 */
export function EditorialImage({
  media,
  sizes = "(max-width: 767px) 100vw, (max-width: 1023px) 92vw, 52vw",
  fullWidth = false,
  disableMotion = false,
  disableParallax = false,
  revealTrigger = "scroll",
  className,
  frameClassName,
}: EditorialImageProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const isApproved = Boolean(media && media.approvedForPublication && media.src);
  const naturalAspect =
    media && media.width > 0 && media.height > 0 ? media.width / media.height : undefined;

  useEditorialMediaAnimation({
    wrapperRef,
    layerRef,
    naturalAspect,
    enabled: isApproved && !disableMotion && !disableParallax && !hasError,
  });

  if (!isApproved || !media) {
    return null;
  }

  const isDataUri = media.src.startsWith("data:");
  const cssAspect = ASPECT_RATIO_CSS[media.aspectRatio] ?? "4 / 5";

  return (
    <figure data-editorial-image={media.id} className={cn("bio-editorial-figure", className)}>
      <MediaReveal
        mode="clip"
        trigger={revealTrigger}
        enabled={!disableMotion && !hasError}
        style={{ aspectRatio: cssAspect }}
        className={cn(
          "bio-editorial-frame",
          fullWidth ? "bio-editorial-frame--fullwidth" : undefined,
          frameClassName
        )}
      >
        <div
          ref={wrapperRef}
          data-bio-treatment={media.treatment ?? "natural"}
          className="pm-parallax"
        >
          <div ref={layerRef} className="pm-parallax-layer">
            <div className="relative h-full w-full">
              {hasError ? (
                <div className="pm-image-fallback" role="img" aria-label={media.alt}>
                  Editorial image unavailable — {media.alt}
                </div>
              ) : (
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  unoptimized={isDataUri}
                  sizes={sizes}
                  onError={() => setHasError(true)}
                  className="bio-editorial-img"
                  style={{ objectPosition: media.objectPosition ?? "50% 35%" }}
                />
              )}
            </div>
          </div>
        </div>
      </MediaReveal>

      <EditorialImageCaption
        caption={media.caption}
        location={media.location}
        year={media.year}
        credit={media.credit}
      />
    </figure>
  );
}
