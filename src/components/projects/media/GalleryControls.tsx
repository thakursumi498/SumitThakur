"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/utils";
import type { ProjectImageAsset } from "@/types";

export function GalleryCounter({
  active,
  total,
  className,
}: {
  active: number;
  total: number;
  className?: string;
}) {
  return (
    <p className={cn("pg-counter", className)} aria-live="polite" aria-atomic="true">
      <span className="sr-only">Image </span>
      <strong>{String(active + 1).padStart(2, "0")}</strong>
      {" / "}
      {String(total).padStart(2, "0")}
    </p>
  );
}

export function GalleryControls({
  canPrev,
  canNext,
  onPrev,
  onNext,
  controlsId,
}: {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  controlsId: string;
}) {
  return (
    <div className="pg-controls">
      <IconButton
        aria-label="Previous image"
        aria-controls={controlsId}
        variant="outline"
        size="md"
        disabled={!canPrev}
        className="disabled:pointer-events-none disabled:opacity-40"
        onClick={onPrev}
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      </IconButton>
      <IconButton
        aria-label="Next image"
        aria-controls={controlsId}
        variant="outline"
        size="md"
        disabled={!canNext}
        className="disabled:pointer-events-none disabled:opacity-40"
        onClick={onNext}
      >
        <ArrowRight className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      </IconButton>
    </div>
  );
}

export function GalleryThumbnails({
  images,
  active,
  onSelect,
}: {
  images: readonly ProjectImageAsset[];
  active: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="pg-thumbs" role="group" aria-label="Gallery thumbnails">
      {images.map((image, index) => (
        <button
          key={image.id ?? image.src}
          type="button"
          className="pg-thumb"
          aria-label={`Show image ${index + 1} of ${images.length}: ${image.alt}`}
          aria-current={index === active ? "true" : undefined}
          onClick={() => onSelect(index)}
        >
          <Image src={image.src} alt="" fill sizes="96px" quality={60} className="object-cover" />
        </button>
      ))}
    </div>
  );
}
