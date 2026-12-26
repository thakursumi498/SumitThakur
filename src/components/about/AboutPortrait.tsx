"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { PointerParallax } from "@/components/interactions/PointerParallax";
import { MediaReveal } from "@/components/projects/media/MediaReveal";
import { useAboutPortraitAnimation } from "@/hooks/useAboutPortraitAnimation";
import type { PortraitAsset } from "@/types/profile";
import { cn } from "@/lib/utils";
import { AboutPortraitCaption } from "./AboutPortraitCaption";

export interface AboutPortraitProps {
  portrait: PortraitAsset | null;
  /** Show a clearly labeled development-only asset specification frame (NEVER set on public /about) */
  showDevPlaceholder?: boolean;
  disableMotion?: boolean;
  disableParallax?: boolean;
  disablePointerTilt?: boolean;
  revealTrigger?: "immediate" | "scroll";
  replayKey?: number;
  className?: string;
}

/**
 * Cinematic editorial personal portrait frame (Prompt 21 Sections 18–26, 42).
 *
 * Strictly isolates transform ownership across four dedicated layers:
 *   1. PortraitLayout (`<figure>`)
 *   2. PortraitRevealMask (`MediaReveal` — clip-path & initial scale `1.08 -> 1`)
 *   3. PortraitParallaxLayer (`useAboutPortraitAnimation` — overscan-safe ScrollTrigger `y`)
 *   4. PortraitPointerLayer (`PointerParallax` subtle `5px` on fine-pointer desktops ONLY)
 *
 * Non-interactive editorial photography: never replaces cursor with project `"View"`.
 */
export function AboutPortrait({
  portrait,
  showDevPlaceholder = false,
  disableMotion = false,
  disableParallax = false,
  disablePointerTilt = false,
  revealTrigger = "scroll",
  replayKey = 0,
  className,
}: AboutPortraitProps) {
  const parallaxWrapperRef = useRef<HTMLDivElement | null>(null);
  const parallaxLayerRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const isApproved = Boolean(portrait && portrait.approvedForPublication && portrait.src);
  const naturalAspect =
    portrait && portrait.width > 0 && portrait.height > 0
      ? portrait.width / portrait.height
      : undefined;

  const { isReducedMotion, canPointerTilt } = useAboutPortraitAnimation({
    wrapperRef: parallaxWrapperRef,
    layerRef: parallaxLayerRef,
    naturalAspect,
    enabled: isApproved && !disableMotion && !disableParallax && !hasError,
  });

  if (!isApproved || !portrait) {
    if (!showDevPlaceholder) {
      return null;
    }

    return (
      <figure data-about-portrait="dev-placeholder" className={cn("about-portrait-col", className)}>
        <div
          role="img"
          aria-label="Development placeholder for approved editorial portrait of Sumit Thakur"
          className="about-portrait-dev-placeholder"
        >
          <span className="type-meta text-[var(--color-muted-dark-text)] uppercase">
            Development Portrait Placeholder
          </span>
          <div className="space-y-2">
            <p className="type-heading-sm text-[var(--color-charcoal)]">
              Approved Personal Portrait Pending
            </p>
            <p className="type-body-sm max-w-[34ch] text-[var(--color-muted-dark-text)]">
              Place an owner-approved 4:5 high-resolution photograph (1200×1500px+) at{" "}
              <code>public/images/real/about/about-portrait.webp</code> (auto-detected by the server
              asset resolver) or update <code>src/config/profile.ts</code>.
            </p>
          </div>
          <span className="type-caption text-[var(--color-muted-dark-text)]">
            Production /about omits this box and uses the text-led editorial spread.
          </span>
        </div>
      </figure>
    );
  }

  const isDataUri = portrait.src.startsWith("data:");
  const revealMode = portrait.isLcpCandidate ? "scale" : "clip";
  const cssAspectRatio =
    portrait.aspectRatio === "3:4" ? "3 / 4" : portrait.aspectRatio === "5:6" ? "5 / 6" : "4 / 5";
  const imageNode = hasError ? (
    <div className="pm-image-fallback" role="img" aria-label={portrait.alt}>
      Portrait image unavailable — {portrait.alt}
    </div>
  ) : (
    <Image
      src={portrait.src}
      alt={portrait.alt}
      fill
      priority={Boolean(portrait.isLcpCandidate)}
      unoptimized={isDataUri}
      placeholder={portrait.blurDataURL && !isDataUri ? "blur" : undefined}
      blurDataURL={portrait.blurDataURL && !isDataUri ? portrait.blurDataURL : undefined}
      sizes="(max-width: 767px) 100vw, (max-width: 1023px) 92vw, 56vw"
      onError={() => setHasError(true)}
      className="about-portrait-img"
      style={{ objectPosition: portrait.objectPosition }}
    />
  );

  const innerWithOptionalPointer =
    canPointerTilt && !disablePointerTilt && !hasError ? (
      <PointerParallax intensity="subtle" duration={0.55} className="about-portrait-pointer">
        {imageNode}
      </PointerParallax>
    ) : (
      <div className="about-portrait-pointer">{imageNode}</div>
    );

  return (
    <figure
      data-about-portrait="approved"
      data-about-portrait-reduced={isReducedMotion ? "true" : "false"}
      className={cn("about-portrait-col", className)}
    >
      <MediaReveal
        mode={revealMode}
        trigger={portrait.isLcpCandidate ? "immediate" : revealTrigger}
        enabled={!disableMotion && !hasError}
        replayKey={replayKey}
        style={{ aspectRatio: cssAspectRatio }}
        className="about-portrait-frame"
      >
        <div
          ref={parallaxWrapperRef}
          data-aspect={portrait.aspectRatio}
          data-treatment={portrait.treatment ?? "natural"}
          className="pm-parallax"
        >
          <div ref={parallaxLayerRef} className="pm-parallax-layer">
            {innerWithOptionalPointer}
          </div>
        </div>
      </MediaReveal>

      <AboutPortraitCaption
        caption={portrait.caption}
        credit={portrait.credit}
        location={portrait.location}
        year={portrait.year}
      />
    </figure>
  );
}
