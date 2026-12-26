import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

export type MediaAspectRatio = "1:1" | "4:5" | "3:2" | "4:3" | "16:9" | "21:9";
export type MediaRadius = "none" | "sm" | "md" | "full";

export interface MediaFrameProps {
  ref?: Ref<HTMLElement>;
  /** Verified image path/URL. Pass null to render an explicit editorial development placeholder. */
  src: string | null;
  alt: string;
  aspectRatio?: MediaAspectRatio;
  sizes?: string;
  objectPosition?: string;
  priority?: boolean;
  radius?: MediaRadius;
  /** Optional subtle editorial tonal scrim overlay. */
  overlay?: "none" | "subtle" | "bottom";
  /** Adds architectural hooks for future GSAP parallax & reveal pipelines. */
  parallax?: boolean;
  reveal?: boolean;
  caption?: string;
  placeholderLabel?: string;
  placeholderMeta?: string;
  imageClassName?: string;
  children?: ReactNode;
  className?: string;
}

const aspectClassMap: Record<MediaAspectRatio, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "3:2": "aspect-[3/2]",
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
  "21:9": "aspect-[21/9]",
};

const radiusClassMap: Record<MediaRadius, string> = {
  none: "rounded-[var(--radius-none)]",
  sm: "rounded-[var(--radius-sm)]",
  md: "rounded-[var(--radius-md)]",
  full: "rounded-[var(--radius-full)]",
};

export function MediaFrame({
  ref,
  src,
  alt,
  aspectRatio = "16:9",
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1200px",
  objectPosition = "center",
  priority = false,
  radius = "none",
  overlay = "none",
  parallax = false,
  reveal = false,
  caption,
  placeholderLabel = "Verified Media Slot",
  placeholderMeta,
  imageClassName,
  children,
  className,
}: MediaFrameProps) {
  return (
    <figure ref={ref} data-media-frame className={cn("m-0 w-full", className)}>
      <div
        data-reveal-media={reveal ? "ready" : undefined}
        className={cn(
          "relative w-full overflow-hidden border border-[var(--color-border-subtle)] bg-[var(--color-surface)]",
          aspectClassMap[aspectRatio],
          radiusClassMap[radius]
        )}
      >
        <div
          data-parallax-media={parallax ? "ready" : undefined}
          className="relative h-full w-full"
        >
          {src ? (
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              loading={priority ? undefined : "lazy"}
              sizes={sizes}
              style={{ objectPosition }}
              className={cn("object-cover", imageClassName)}
            />
          ) : (
            <div
              role="img"
              aria-label={alt}
              className="flex h-full w-full flex-col justify-between p-5 md:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="type-meta text-[var(--color-text-secondary)]">
                  {placeholderLabel}
                </span>
                <span className="type-meta text-[var(--color-text-secondary)] tabular-nums">
                  {aspectRatio}
                </span>
              </div>

              <div className="my-auto flex items-center justify-center py-3">
                <span aria-hidden="true" className="h-px w-12 bg-[var(--color-border)]" />
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="type-caption text-[var(--color-text-secondary)]">{alt}</span>
                {placeholderMeta ? (
                  <span className="type-meta text-[var(--color-text-secondary)]">
                    {placeholderMeta}
                  </span>
                ) : null}
              </div>
            </div>
          )}
        </div>

        {overlay === "subtle" ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[var(--color-deep-black)]/15"
          />
        ) : null}

        {overlay === "bottom" ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[var(--color-deep-black)]/55 to-transparent"
          />
        ) : null}

        {children}
      </div>

      {caption ? (
        <figcaption className="type-caption mt-3 text-[var(--color-text-secondary)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
