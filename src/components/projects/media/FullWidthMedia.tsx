import { cn } from "@/lib/utils";
import type { ProjectImageAsset, ProjectMediaAspectRatio, ProjectVideoAsset } from "@/types";
import { ProjectMediaFrame } from "./ProjectMediaFrame";
import { ProjectVideo } from "./ProjectVideo";

export interface FullWidthMediaProps {
  image?: ProjectImageAsset;
  video?: ProjectVideoAsset;
  layout?: "full-bleed" | "contained";
  aspectRatio?: ProjectMediaAspectRatio;
  enableReveal?: boolean;
  enableParallax?: boolean;
  enableLightbox?: boolean;
  mediaNumber?: string;
  mediaLabel?: string;
  videoTitle?: string;
  background?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Full-bleed / contained large media composition. Natural proportions determine the strongest
 * composition (no forced full-viewport height). Supports reveal, overscan-safe parallax, caption
 * and optional fullscreen viewer. Renders nothing when neither verified media exists.
 */
export function FullWidthMedia({
  image,
  video,
  layout = "contained",
  aspectRatio,
  enableReveal = true,
  enableParallax = false,
  enableLightbox = false,
  mediaNumber,
  mediaLabel,
  videoTitle = "Project demonstration",
  background,
  priority = false,
  className,
}: FullWidthMediaProps) {
  if (!image && !video) return null;
  const isFullBleed = layout === "full-bleed";

  const media = video ? (
    <ProjectVideo
      video={video}
      title={videoTitle}
      mediaNumber={mediaNumber}
      mediaLabel={mediaLabel}
    />
  ) : image ? (
    <ProjectMediaFrame
      asset={image}
      aspectRatio={aspectRatio}
      sizes={isFullBleed ? "100vw" : "(max-width: 768px) 94vw, (max-width: 1440px) 88vw, 1344px"}
      priority={priority}
      enableReveal={enableReveal}
      enableParallax={enableParallax}
      enableLightbox={enableLightbox}
      mediaNumber={mediaNumber}
      mediaLabel={mediaLabel}
      background={background}
    />
  ) : null;

  return isFullBleed ? (
    <div className={cn("pm-bleed w-full", className)}>{media}</div>
  ) : (
    <div className={cn("cs-container", className)}>{media}</div>
  );
}
