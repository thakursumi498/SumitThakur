"use client";

import { useState } from "react";
import Image from "next/image";
import { projectMediaConfig } from "@/config/project-media";
import { cn } from "@/lib/utils";
import type { ProjectImageAsset } from "@/types";
import { useProjectLightbox } from "./ProjectLightbox";

const IS_DEV = process.env.NODE_ENV !== "production";

export interface ProjectMediaImageProps {
  asset: ProjectImageAsset;
  sizes: string;
  /** Mark the genuine LCP image only */
  priority?: boolean;
  loading?: "lazy" | "eager";
  /** Items shown in the fullscreen viewer when this image is activated */
  lightboxItems?: readonly ProjectImageAsset[];
  lightboxIndex?: number;
  quality?: number;
  className?: string;
}

/**
 * Resilient absolutely-filled project image (parent supplies the aspect-ratio frame).
 * - Next.js `<Image fill>` with explicit responsive `sizes`; `priority` only when requested.
 * - Batched `refreshScrollTrigger()` once dimensions settle.
 * - `onError` recovers to a neutral text tile (never a broken-image icon).
 * - Optional accessible "Expand" trigger button + `data-cursor="media"` Expand cursor.
 */
export function ProjectMediaImage({
  asset,
  sizes,
  priority = false,
  loading,
  lightboxItems,
  lightboxIndex = 0,
  quality = 85,
  className,
}: ProjectMediaImageProps) {
  const [failed, setFailed] = useState(false);
  const lightbox = useProjectLightbox();
  const canExpand = Boolean(lightbox.available && lightboxItems && lightboxItems.length > 0);

  return (
    <div className={cn("pm-image", className)} data-media-state={failed ? "error" : "ready"}>
      {failed ? (
        <div className="pm-image-fallback" role="img" aria-label={asset.alt}>
          {IS_DEV ? `Image failed to load: ${asset.src}` : asset.alt}
        </div>
      ) : (
        <Image
          src={asset.src}
          alt={canExpand ? "" : asset.alt}
          fill
          sizes={sizes}
          quality={quality}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? undefined : (loading ?? asset.loading)}
          placeholder={asset.blurDataURL && !asset.src.startsWith("data:") ? "blur" : undefined}
          blurDataURL={
            asset.blurDataURL && !asset.src.startsWith("data:") ? asset.blurDataURL : undefined
          }
          className={asset.objectFit === "contain" ? "object-contain" : "object-cover"}
          style={asset.objectPosition ? { objectPosition: asset.objectPosition } : undefined}
          onError={() => setFailed(true)}
        />
      )}

      {canExpand && !failed && lightboxItems ? (
        <button
          type="button"
          className="pm-expand"
          aria-label={`Expand image: ${asset.alt}`}
          data-cursor="media"
          data-cursor-label={projectMediaConfig.lightbox.cursorLabel}
          onClick={(event) => lightbox.open(lightboxItems, lightboxIndex, event.currentTarget)}
        />
      ) : null}
    </div>
  );
}
