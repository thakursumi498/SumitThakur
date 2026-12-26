import { cn } from "@/lib/utils";
import type { ImageGridLayout, ProjectImageAsset, ProjectMediaAspectRatio } from "@/types";
import { ProjectMediaFrame } from "./ProjectMediaFrame";

export interface ProjectImageGridProps {
  images: readonly ProjectImageAsset[];
  layout?: ImageGridLayout;
  aspectRatio?: ProjectMediaAspectRatio;
  enableReveal?: boolean;
  enableParallax?: boolean;
  enableLightbox?: boolean;
  background?: string;
  className?: string;
}

/**
 * Editorial image grid: equal 2-up, 60/40, large + supporting, trio, or single column. Zero/minimal
 * radius, 16–40px gaps, real intrinsic ratios (no generic masonry).
 */
export function ProjectImageGrid({
  images,
  layout = "equal-2",
  aspectRatio,
  enableReveal = true,
  enableParallax = false,
  enableLightbox = false,
  background,
  className,
}: ProjectImageGridProps) {
  if (images.length === 0) return null;

  return (
    <div className={cn("pm-grid", className)} data-layout={layout}>
      {images.map((image, index) => (
        <ProjectMediaFrame
          key={image.id ?? image.src}
          asset={image}
          aspectRatio={aspectRatio}
          sizes={
            layout === "single-column"
              ? "(max-width: 768px) 94vw, 1200px"
              : "(max-width: 768px) 94vw, (max-width: 1280px) 48vw, 640px"
          }
          enableReveal={enableReveal}
          enableParallax={enableParallax}
          enableLightbox={enableLightbox}
          lightboxItems={images}
          lightboxIndex={index}
          mediaNumber={String(index + 1).padStart(2, "0")}
          background={background}
        />
      ))}
    </div>
  );
}
