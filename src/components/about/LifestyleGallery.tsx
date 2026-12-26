"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { MediaReveal } from "@/components/projects/media/MediaReveal";
import { ParallaxMedia } from "@/components/projects/media/ParallaxMedia";
import {
  ProjectLightboxProvider,
  useProjectLightbox,
  type LightboxImageItem,
} from "@/components/projects/media/ProjectLightbox";
import { personalIdentityConfig } from "@/config/personal";
import type { PublishedPersonalPhoto } from "@/types/personal";
import { cn } from "@/lib/utils";

export interface LifestyleGalleryProps {
  photos: readonly PublishedPersonalPhoto[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  sectionLabel?: string;
  headline?: string;
  supportingStatement?: string;
  lightboxEnabled?: boolean;
  parallaxEnabled?: boolean;
  disableMotion?: boolean;
  className?: string;
}

function LifestylePhotoTile({
  photo,
  index,
  allLightboxItems,
  slotClassName,
  sizes,
  lightboxEnabled,
  parallaxEnabled,
  disableMotion,
}: {
  photo: PublishedPersonalPhoto;
  index: number;
  allLightboxItems: readonly LightboxImageItem[];
  slotClassName: string;
  sizes: string;
  lightboxEnabled: boolean;
  parallaxEnabled: boolean;
  disableMotion: boolean;
}) {
  const [hasError, setHasError] = useState(false);
  const lightbox = useProjectLightbox();
  const { isReducedMotion, motionProfile } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const canOpenLightbox = lightboxEnabled && lightbox.available && !hasError;
  const naturalAspect = photo.width / photo.height;
  const captionMeta = [photo.locationLabel, photo.captureDate, photo.photographerCredit]
    .filter(Boolean)
    .join(" · ");

  const mediaFrame = hasError ? (
    <div
      className="pi-photo-fallback"
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      role="img"
      aria-label={photo.alt}
      data-photo-error="true"
    >
      <span className="pi-eyebrow">Image unavailable</span>
      <p className="pi-photo-fallback-alt">{photo.alt}</p>
    </div>
  ) : (
    <MediaReveal
      mode="clip"
      trigger="scroll"
      enabled={!effectiveReduced}
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      className="pi-photo-reveal"
    >
      <ParallaxMedia
        enabled={parallaxEnabled && !effectiveReduced}
        naturalAspect={naturalAspect}
        maxTravelPx={36}
        className="h-full w-full"
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes={sizes}
          loading="lazy"
          unoptimized={photo.src.startsWith("data:")}
          placeholder={photo.blurDataURL && !photo.src.startsWith("data:") ? "blur" : undefined}
          blurDataURL={
            photo.blurDataURL && !photo.src.startsWith("data:") ? photo.blurDataURL : undefined
          }
          onError={() => setHasError(true)}
          className={cn(
            "pi-photo-img",
            photo.objectFit === "contain" ? "object-contain" : "object-cover",
            canOpenLightbox ? "pi-photo-img--interactive" : undefined
          )}
          style={{ objectPosition: photo.objectPosition }}
        />
      </ParallaxMedia>
    </MediaReveal>
  );

  return (
    <figure className={cn("pi-photo-figure", slotClassName)} data-lifestyle-photo={photo.id}>
      {canOpenLightbox ? (
        <CursorTarget mode="project" label="View" as="div" disabled={effectiveReduced}>
          <button
            type="button"
            className="pi-photo-trigger"
            aria-label={`View photograph: ${photo.caption ?? photo.alt}`}
            onClick={(event) => lightbox.open(allLightboxItems, index, event.currentTarget)}
          >
            {mediaFrame}
          </button>
        </CursorTarget>
      ) : (
        <div className="pi-photo-static">{mediaFrame}</div>
      )}

      {photo.caption || captionMeta ? (
        <figcaption className="pi-photo-caption">
          {photo.caption ? <span className="pi-photo-caption-text">{photo.caption}</span> : null}
          {captionMeta ? <span className="pi-photo-caption-meta">{captionMeta}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function LifestyleGalleryContent({
  photos,
  sectionId = "lifestyle",
  headingAs = "h2",
  sectionLabel = personalIdentityConfig.photography.sectionLabel,
  headline = personalIdentityConfig.photography.headline,
  supportingStatement,
  lightboxEnabled = personalIdentityConfig.photography.lightboxEnabled,
  parallaxEnabled = personalIdentityConfig.photography.parallaxEnabled,
  disableMotion = false,
  className,
}: LifestyleGalleryProps) {
  const lightboxItems = useMemo<readonly LightboxImageItem[]>(
    () =>
      photos.map((p) => ({
        id: p.id,
        src: p.src,
        alt: p.alt,
        width: p.width,
        height: p.height,
        caption: p.caption,
        credit: [p.locationLabel, p.captureDate, p.photographerCredit].filter(Boolean).join(" · "),
      })),
    [photos]
  );

  if (photos.length === 0) {
    return null;
  }

  const Heading = headingAs;
  const headingId = `${sectionId}-heading`;
  const isSingle = photos.length === 1;

  const getSlotClass = (idx: number): string => {
    if (isSingle) return "pi-photo-slot--single";
    const mod = idx % 3;
    if (mod === 0) return "pi-photo-slot--primary";
    if (mod === 1) return "pi-photo-slot--secondary";
    return "pi-photo-slot--tertiary";
  };

  const getSlotSizes = (idx: number): string => {
    if (isSingle) return "(max-width: 1024px) 100vw, 1080px";
    const mod = idx % 3;
    if (mod === 0) return "(max-width: 768px) 100vw, 66vw";
    if (mod === 1) return "(max-width: 768px) 100vw, 38vw";
    return "(max-width: 768px) 100vw, 54vw";
  };

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-about-surface-band="light"
      data-lifestyle-gallery=""
      data-photo-count={String(photos.length)}
      aria-labelledby={headingId}
      className={cn("pi-gallery-section", className)}
    >
      <div className="about-container">
        <div className="pi-gallery-header">
          <div>
            <p className="pi-eyebrow">{sectionLabel}</p>
            <Heading id={headingId} className="pi-section-heading">
              {headline}
            </Heading>
          </div>
          {supportingStatement ? (
            <p className="pi-section-supporting">{supportingStatement}</p>
          ) : null}
        </div>

        <div className={cn("pi-gallery-grid", isSingle ? "pi-gallery-grid--single" : undefined)}>
          {photos.map((photo, index) => (
            <LifestylePhotoTile
              key={photo.id}
              photo={photo}
              index={index}
              allLightboxItems={lightboxItems}
              slotClassName={getSlotClass(index)}
              sizes={getSlotSizes(index)}
              lightboxEnabled={lightboxEnabled}
              parallaxEnabled={parallaxEnabled}
              disableMotion={disableMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Authentic Lifestyle Photography Gallery (Prompt 25 Sections 37–48).
 *
 * - Strictly returns `null` when zero approved on-disk photographs exist.
 * - Adapts automatically between single-photo editorial spread (`1` photo) and 12-column
 *   asymmetric editorial composition (`2+` photos).
 * - Reuses existing `MediaReveal`, `ParallaxMedia`, and shared `ProjectLightboxProvider`
 *   (zero duplicate modal or parallax engines).
 */
export function LifestyleGallery(props: LifestyleGalleryProps) {
  const existingLightbox = useProjectLightbox();
  if (props.photos.length === 0) return null;

  const lightboxEnabled =
    props.lightboxEnabled ?? personalIdentityConfig.photography.lightboxEnabled;

  if (existingLightbox.available || !lightboxEnabled) {
    return <LifestyleGalleryContent {...props} lightboxEnabled={lightboxEnabled} />;
  }

  return (
    <ProjectLightboxProvider ariaLabel="Personal photograph viewer">
      <LifestyleGalleryContent {...props} lightboxEnabled={lightboxEnabled} />
    </ProjectLightboxProvider>
  );
}
