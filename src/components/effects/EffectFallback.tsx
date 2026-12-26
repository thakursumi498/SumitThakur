"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const IS_DEV = process.env.NODE_ENV !== "production";

export interface EffectFallbackProps {
  src: string | null;
  alt: string;
  sizes?: string;
  quality?: number;
  priority?: boolean;
  loading?: "lazy" | "eager";
  blurDataURL?: string;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  backgroundColor?: string;
  /** Decorative containers set alt="" to avoid duplicate screen-reader noise */
  decorative?: boolean;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  fallbackBadge?: string;
  onImageLoad?: () => void;
  onImageError?: () => void;
  className?: string;
  imageClassName?: string;
}

/**
 * Baseline resilient optimized `<Image>` surface shared beneath every WebGL-enhanced
 * image effect (Phase 8.2 Section 04 & Section 28).
 *
 * - Always renders semantic HTML/Next.js `<Image>` immediately (zero CLS, instant LCP/paint,
 *   full accessibility and screen-reader `alt` preservation).
 * - Recovers gracefully on `onError` or missing `src` with an honest matte tile.
 */
export function EffectFallback({
  src,
  alt,
  sizes = "(max-width: 768px) 94vw, (max-width: 1280px) 46vw, 600px",
  quality = 85,
  priority = false,
  loading,
  blurDataURL,
  objectFit = "cover",
  objectPosition,
  backgroundColor = "var(--color-charcoal)",
  decorative = false,
  fallbackTitle,
  fallbackSubtitle,
  fallbackBadge,
  onImageLoad,
  onImageError,
  className,
  imageClassName,
}: EffectFallbackProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasError = Boolean(src && failedSrc === src);
  const showImage = Boolean(src) && !hasError;
  const resolvedAlt = decorative ? "" : alt;
  const useBlur = Boolean(blurDataURL && src && !src.startsWith("data:"));

  const imgStyle: CSSProperties | undefined = objectPosition ? { objectPosition } : undefined;

  return (
    <div
      data-effect-fallback-state={showImage ? "ready" : hasError ? "error" : "pending"}
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{ backgroundColor }}
    >
      {showImage && src ? (
        <Image
          src={src}
          alt={resolvedAlt}
          fill
          sizes={sizes}
          quality={quality}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? undefined : loading}
          placeholder={useBlur ? "blur" : undefined}
          blurDataURL={useBlur ? blurDataURL : undefined}
          className={cn(
            objectFit === "contain" ? "object-contain" : "object-cover",
            imageClassName
          )}
          style={imgStyle}
          onLoad={onImageLoad}
          onError={() => {
            setFailedSrc(src);
            onImageError?.();
          }}
        />
      ) : (
        <div
          aria-hidden={decorative ? undefined : undefined}
          role={decorative ? undefined : "img"}
          aria-label={decorative ? undefined : alt}
          className="flex h-full min-h-0 w-full flex-col justify-between gap-2.5 p-4 text-[var(--color-white)] sm:gap-3 sm:p-5 md:p-6"
        >
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span className="type-meta truncate text-[var(--color-muted-light-text)]">
              {fallbackSubtitle ?? "Project Preview"}
            </span>
            {fallbackBadge ? (
              <span className="type-meta shrink-0 text-[var(--color-muted-light-text)] tabular-nums">
                {fallbackBadge}
              </span>
            ) : null}
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-center border border-white/14 px-3.5 py-2.5 sm:px-5 sm:py-4">
            <p className="text-base leading-snug font-medium tracking-[-0.015em] text-[var(--color-white)] sm:text-xl">
              {fallbackTitle ?? alt}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 text-[var(--color-muted-light-text)]">
            <span className="type-caption truncate">
              {IS_DEV
                ? hasError
                  ? "Missing image fallback active"
                  : "Verified screenshot pending"
                : (fallbackTitle ?? alt)}
            </span>
            <span className="type-meta shrink-0">4:3</span>
          </div>
        </div>
      )}
    </div>
  );
}
