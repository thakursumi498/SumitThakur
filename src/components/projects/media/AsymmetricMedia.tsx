import { cn } from "@/lib/utils";
import type { AsymmetricMediaLayout, ProjectImageAsset } from "@/types";
import { ProjectMediaFrame } from "./ProjectMediaFrame";

export interface AsymmetricMediaProps {
  images: readonly ProjectImageAsset[];
  layout: AsymmetricMediaLayout;
  enableReveal?: boolean;
  enableParallax?: boolean;
  enableLightbox?: boolean;
  background?: string;
  className?: string;
}

/**
 * Asymmetric editorial composition on a 12-column CSS grid (no absolute positioning). Collapses to a
 * single logical reading-order column on mobile with intentional negative space on desktop.
 */
export function AsymmetricMedia({
  images,
  layout,
  enableReveal = true,
  enableParallax = false,
  enableLightbox = false,
  background,
  className,
}: AsymmetricMediaProps) {
  const limit = layout === "trio" ? 3 : 2;
  const sliced = images.slice(0, limit);
  if (sliced.length === 0) return null;
  // Keep DOM order identical to visual order: large-right shows the small image first (left)
  const visible = layout === "large-right" ? [...sliced].reverse() : sliced;

  return (
    <div className={cn("pm-asym", className)} data-layout={layout}>
      {visible.map((image, index) => (
        <ProjectMediaFrame
          key={image.id ?? image.src}
          asset={image}
          sizes={index === 0 ? "(max-width: 768px) 94vw, 62vw" : "(max-width: 768px) 94vw, 36vw"}
          enableReveal={enableReveal}
          revealMode={index === 1 ? "clip-horizontal" : "clip"}
          enableParallax={enableParallax && index === 0}
          enableLightbox={enableLightbox}
          lightboxItems={visible}
          lightboxIndex={index}
          mediaNumber={String(index + 1).padStart(2, "0")}
          background={background}
        />
      ))}
    </div>
  );
}
