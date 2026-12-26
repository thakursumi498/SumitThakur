"use client";

import { useId, type KeyboardEvent } from "react";
import { projectMediaConfig } from "@/config/project-media";
import { useProjectGallery } from "@/hooks/useProjectGallery";
import { cn } from "@/lib/utils";
import type { ProjectImageAsset, ProjectMediaAspectRatio } from "@/types";
import { GalleryControls, GalleryCounter, GalleryThumbnails } from "./GalleryControls";
import { MediaCaption } from "./MediaCaption";
import { ProjectMediaImage } from "./ProjectMediaImage";

const RATIO_MAP: Record<ProjectMediaAspectRatio, string> = {
  "16:9": "16 / 9",
  "16:10": "16 / 10",
  "4:3": "4 / 3",
  "3:2": "3 / 2",
  "21:9": "21 / 9",
  "1:1": "1 / 1",
  "4:5": "4 / 5",
};

export interface ProjectGalleryProps {
  images: readonly ProjectImageAsset[];
  aspectRatio?: ProjectMediaAspectRatio;
  showThumbnails?: boolean;
  showCounter?: boolean;
  loop?: boolean;
  enableLightbox?: boolean;
  background?: string;
  label?: string;
  className?: string;
}

/**
 * Visitor-controlled project gallery (Prompt 18 Sections 28–31) — never auto-rotates.
 * One native scroll-snap track (swipe / trackpad / keyboard), GSAP-tweened `scrollLeft` for
 * button navigation, stable media IDs, adjacent-only eager loading, inert off-screen slides and an
 * `aria-live` counter. Optional thumbnails and fullscreen viewer.
 */
export function ProjectGallery({
  images,
  aspectRatio = "16:10",
  showThumbnails = projectMediaConfig.gallery.enableThumbnails,
  showCounter = true,
  loop = projectMediaConfig.gallery.loop,
  enableLightbox = projectMediaConfig.gallery.enableLightbox,
  background,
  label = "Project gallery",
  className,
}: ProjectGalleryProps) {
  const trackId = useId();
  const { trackRef, active, goTo, next, prev, canPrev, canNext } = useProjectGallery({
    count: images.length,
    loop,
  });

  if (images.length === 0) return null;

  const current = images[active];
  const range = projectMediaConfig.gallery.adjacentEagerRange;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.closest("[data-gallery-thumbs]"))
      return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    }
  };

  return (
    <div
      className={cn("pg", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
      style={
        background ? ({ ["--pm-bg" as string]: background } as React.CSSProperties) : undefined
      }
    >
      <div className="pg-viewport">
        <div
          ref={trackRef}
          id={trackId}
          className="pg-track"
          style={{ ["--pg-ar" as string]: RATIO_MAP[aspectRatio] }}
          tabIndex={0}
          aria-label={`${label} images`}
          aria-live="off"
        >
          {images.map((image, index) => (
            <div
              key={image.id ?? image.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${images.length}`}
              inert={index !== active}
              className="pg-slide"
              data-slide-id={image.id ?? image.src}
            >
              <ProjectMediaImage
                asset={image}
                sizes="(max-width: 768px) 94vw, (max-width: 1440px) 88vw, 1344px"
                loading={Math.abs(index - active) <= range ? "eager" : "lazy"}
                lightboxItems={enableLightbox ? images : undefined}
                lightboxIndex={index}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="pg-footer">
        <div className="min-w-0">
          {showCounter ? <GalleryCounter active={active} total={images.length} /> : null}
          {current ? <MediaCaption caption={current.caption} className="!mt-2" /> : null}
        </div>
        {images.length > 1 ? (
          <GalleryControls
            controlsId={trackId}
            canPrev={canPrev}
            canNext={canNext}
            onPrev={prev}
            onNext={next}
          />
        ) : null}
      </div>

      {showThumbnails && images.length > 1 ? (
        <div data-gallery-thumbs="">
          <GalleryThumbnails images={images} active={active} onSelect={goTo} />
        </div>
      ) : null}
    </div>
  );
}
