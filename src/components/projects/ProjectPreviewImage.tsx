"use client";

import { useState } from "react";
import Image from "next/image";
import type { ProjectListing, ProjectMedia } from "@/types";
import { cn } from "@/lib/utils";

const IS_DEV = process.env.NODE_ENV !== "production";

export interface ProjectPreviewImageProps {
  project: ProjectListing;
  media: ProjectMedia | null;
  index: number;
  total: number;
  /** Decorative previews set alt="" inside aria-hidden containers; visible thumbnails supply descriptive alt */
  decorative?: boolean;
  sizes?: string;
  /** Optional explicit fallback image path for testing onError resilience in dev playground */
  overrideSrc?: string | null;
  className?: string;
}

/**
 * Shared resilient image & matte placeholder renderer for both the floating desktop
 * preview reel and the visible mobile/tablet/reduced-motion gallery (Prompt 15 Sections 20–22).
 *
 * - Renders Next.js `<Image>` when a verified screenshot exists.
 * - Gracefully recovers on `onError` (or when `media` is null) with an honest monochromatic
 *   editorial matte frame keyed to `project.backgroundColor` — never fabricating fake UI.
 * - Omits dev-only asset hints in production builds.
 */
export function ProjectPreviewImage({
  project,
  media,
  index,
  total,
  decorative = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 440px",
  overrideSrc,
  className,
}: ProjectPreviewImageProps) {
  const effectiveSrc = overrideSrc !== undefined ? overrideSrc : (media?.src ?? null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasImageError = Boolean(effectiveSrc && failedSrc === effectiveSrc);
  const showImage = Boolean(effectiveSrc) && !hasImageError;
  const resolvedAlt = decorative
    ? ""
    : (media?.alt ?? `${project.name} — ${project.category} preview`);

  const useBlurPlaceholder = Boolean(
    media?.blurDataURL && effectiveSrc && !effectiveSrc.startsWith("data:")
  );

  return (
    <div
      data-project-media-state={showImage ? "loaded" : hasImageError ? "error-fallback" : "pending"}
      className={cn(
        "relative flex h-full w-full flex-col justify-between overflow-hidden text-[var(--color-white)]",
        showImage ? "p-0" : "p-4 sm:p-5 md:p-6",
        className
      )}
      style={{ backgroundColor: project.backgroundColor }}
    >
      {showImage && effectiveSrc ? (
        <div className="relative h-full w-full overflow-hidden">
          <Image
            src={effectiveSrc}
            alt={resolvedAlt}
            fill
            sizes={sizes}
            quality={85}
            placeholder={useBlurPlaceholder ? "blur" : undefined}
            blurDataURL={useBlurPlaceholder ? media?.blurDataURL : undefined}
            className="object-cover"
            onError={() => setFailedSrc(effectiveSrc)}
          />
        </div>
      ) : (
        <div
          aria-hidden={decorative ? undefined : true}
          className="flex h-full min-h-0 w-full flex-col justify-between gap-2.5 sm:gap-3"
        >
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span className="type-meta truncate text-[var(--color-muted-light-text)]">
              {project.category}
            </span>
            <span className="type-meta shrink-0 text-[var(--color-muted-light-text)] tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center border border-white/14 px-3.5 py-2.5 sm:px-5 sm:py-4">
            <p className="text-base leading-snug font-medium tracking-[-0.015em] text-[var(--color-white)] sm:text-xl">
              {project.name}
            </p>
            <p className="type-caption mt-1 line-clamp-2 max-w-[34ch] text-[var(--color-muted-light-text)]">
              {project.shortDescription}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 text-[var(--color-muted-light-text)]">
            <span className="type-caption truncate">
              {IS_DEV
                ? hasImageError
                  ? "Missing image fallback active"
                  : "Verified screenshot pending"
                : project.name}
            </span>
            <span className="type-meta shrink-0">4:3</span>
          </div>
        </div>
      )}
    </div>
  );
}
