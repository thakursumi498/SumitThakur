"use client";

import type { CSSProperties } from "react";
import type { MediaRevealMode } from "@/lib/animations";
import type { ProjectImageAsset, ProjectMediaAspectRatio } from "@/types";
import { cn } from "@/lib/utils";
import { MediaCaption } from "./MediaCaption";
import { MediaReveal } from "./MediaReveal";
import { ParallaxMedia } from "./ParallaxMedia";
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

export interface ProjectMediaFrameProps {
  asset: ProjectImageAsset;
  sizes: string;
  aspectRatio?: ProjectMediaAspectRatio;
  priority?: boolean;
  enableReveal?: boolean;
  enableParallax?: boolean;
  maxParallaxPx?: number;
  /** Items passed to the fullscreen viewer when enabled (defaults to this single image) */
  lightboxItems?: readonly ProjectImageAsset[];
  lightboxIndex?: number;
  enableLightbox?: boolean;
  mediaNumber?: string;
  mediaLabel?: string;
  /** Reveal mode: `scale` for LCP-safe covers, `clip` or `clip-horizontal` for scroll-triggered sections */
  revealMode?: MediaRevealMode;
  revealTrigger?: "immediate" | "scroll";
  replayKey?: number;
  background?: string;
  className?: string;
  showCaption?: boolean;
}

/**
 * Composed project media figure: `<figure>` > MediaReveal (clip/scale) > ParallaxMedia (y) >
 * ProjectMediaImage (hover). Aspect ratio comes from the asset's intrinsic dimensions unless
 * explicitly overridden, so screenshots are never stretched or cropped unexpectedly.
 */
export function ProjectMediaFrame({
  asset,
  sizes,
  aspectRatio,
  priority = false,
  enableReveal = true,
  enableParallax = false,
  maxParallaxPx,
  lightboxItems,
  lightboxIndex = 0,
  enableLightbox = false,
  mediaNumber,
  mediaLabel,
  revealMode = "clip",
  revealTrigger = "scroll",
  replayKey = 0,
  background,
  className,
  showCaption = true,
}: ProjectMediaFrameProps) {
  const naturalAspect =
    asset.width > 0 && asset.height > 0 ? asset.width / asset.height : undefined;
  const style: CSSProperties = {
    aspectRatio: aspectRatio
      ? RATIO_MAP[aspectRatio]
      : naturalAspect
        ? `${asset.width} / ${asset.height}`
        : "16 / 10",
    ...(background ? ({ ["--pm-bg" as string]: background } as CSSProperties) : {}),
  };

  return (
    <figure className={cn("w-full", className)}>
      <MediaReveal
        mode={revealMode}
        trigger={revealTrigger}
        enabled={enableReveal}
        replayKey={replayKey}
        style={style}
      >
        <ParallaxMedia
          enabled={enableParallax}
          naturalAspect={naturalAspect}
          maxTravelPx={maxParallaxPx}
        >
          <ProjectMediaImage
            asset={asset}
            sizes={sizes}
            priority={priority}
            lightboxItems={enableLightbox ? (lightboxItems ?? [asset]) : undefined}
            lightboxIndex={lightboxIndex}
          />
        </ParallaxMedia>
      </MediaReveal>
      {showCaption ? (
        <MediaCaption caption={asset.caption} number={mediaNumber} label={mediaLabel} />
      ) : null}
    </figure>
  );
}
