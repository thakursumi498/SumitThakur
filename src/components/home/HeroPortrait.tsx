"use client";

import { useState } from "react";
import Image from "next/image";
import { PointerParallax } from "@/components/interactions";
import { homepageHeroConfig } from "@/config/homepage";
import { HERO_LAYER_TOKENS } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface ResolvedHeroPortraitAsset {
  readonly src: string;
  readonly alt?: string;
  readonly blurDataURL?: string;
  readonly focalPoint?: string;
  readonly isDemo?: boolean;
}

export interface HeroPortraitProps {
  /** Optional portrait src override for dev playground testing (including error fallback testing) */
  srcOverride?: string | null;
  /** Server-resolved portrait asset (avoids shipping the full demo asset manifest to the client) */
  resolvedAsset?: ResolvedHeroPortraitAsset | null;
  className?: string;
}

/**
 * Layer 03 — Full-height centered editorial portrait composition (Prompts 11–12).
 *
 * Uses three strictly isolated nested transform wrappers so animations never conflict:
 * 1. `[data-hero-portrait-scroll]`   -> ScrollTrigger subtle upward drift (-7.5% desktop)
 * 2. `[data-hero-portrait-entrance]` -> Coordinated GSAP entrance settle
 * 3. `PointerParallax`               -> Subtle desktop-only fine-pointer depth (5px max)
 *
 * Zero-fabrication & resilience policy:
 * - Renders authentic high-resolution `next/image` (`priority`) when `portrait.src` is configured.
 * - Gracefully recovers to the clean architectural studio vessel if an image fails to load (`onError`).
 * - Labels illustrative photography until an approved portrait is available.
 */
export function HeroPortrait({ srcOverride, resolvedAsset, className }: HeroPortraitProps) {
  const { portrait, animation } = homepageHeroConfig;
  const resolvedSrc =
    srcOverride !== undefined ? srcOverride : (portrait.src ?? resolvedAsset?.src ?? null);
  const resolvedAlt = portrait.src ? portrait.alt : (resolvedAsset?.alt ?? portrait.alt);
  const resolvedBlur =
    srcOverride === undefined || srcOverride === resolvedAsset?.src
      ? resolvedAsset?.blurDataURL
      : undefined;
  const [hasImageError, setHasImageError] = useState(false);
  const isDev = process.env.NODE_ENV !== "production";

  const showImage = Boolean(resolvedSrc) && !hasImageError;

  const visualContent =
    showImage && resolvedSrc ? (
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 8%, black 100%), linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          maskComposite: "intersect",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 8%, black 100%), linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          WebkitMaskComposite: "source-in",
        }}
      >
        <Image
          src={resolvedSrc}
          alt={resolvedAlt}
          fill
          priority
          fetchPriority="high"
          quality={85}
          placeholder={resolvedBlur ? "blur" : undefined}
          blurDataURL={resolvedBlur}
          onError={() => setHasImageError(true)}
          sizes="(max-width: 767px) 86vw, (max-width: 1023px) 56vw, (max-width: 1599px) 36vw, 44rem"
          style={
            resolvedAsset?.focalPoint ? { objectPosition: resolvedAsset.focalPoint } : undefined
          }
          className="object-cover [object-position:50%_14%] select-none md:[object-position:50%_16%]"
        />
      </div>
    ) : (
      <div
        role="img"
        aria-label={portrait.alt}
        data-portrait-placeholder={
          hasImageError ? "load-fallback" : isDev ? "development" : "awaiting-asset"
        }
        className="hero-portrait-placeholder flex flex-col items-center justify-start pt-16 sm:pt-20 md:pt-24"
      >
        <span
          aria-hidden="true"
          className="h-10 w-px bg-gradient-to-b from-white/35 to-transparent"
        />
        {isDev ? (
          <div className="hero-portrait-dev-meta mt-5 px-6 text-center">
            <p className="type-meta tracking-[0.16em] text-white/85 uppercase">
              {hasImageError ? "Portrait Load Fallback" : "Development Portrait Slot"}
            </p>
            <p className="hero-portrait-dev-sub type-caption mt-2 text-white/75">
              {hasImageError
                ? `Could not load image at ${resolvedSrc}`
                : `Awaiting authentic portrait of ${homepageHeroConfig.displayName}`}
            </p>
            <p className="hero-portrait-dev-sub mt-1.5 font-mono text-[11px] text-white/65">
              {portrait.assetPathHint}
            </p>
            <p className="hero-portrait-dev-sub mt-1 text-[11px] text-white/60">
              {portrait.requiredSpec}
            </p>
          </div>
        ) : null}
      </div>
    );

  return (
    <div
      data-hero-portrait-stage=""
      className={cn("hero-portrait-stage", HERO_LAYER_TOKENS.portrait, className)}
    >
      {/* Wrapper 1: ScrollTrigger subtle upward drift (with bottom overscan bleed preventing gaps) */}
      <div data-hero-portrait-scroll="" className="hero-portrait-vessel">
        {/* Wrapper 2: Coordinated GSAP entrance settle */}
        <div data-hero-portrait-entrance="" className="h-full w-full">
          {/* Wrapper 3: Optional subtle desktop-only pointer parallax (5px max) */}
          {animation.enablePointerParallax ? (
            <PointerParallax
              intensity="subtle"
              layer="background"
              duration={0.55}
              className="h-full w-full"
            >
              {visualContent}
            </PointerParallax>
          ) : (
            visualContent
          )}
        </div>
      </div>
      {showImage && resolvedAsset?.isDemo ? (
        <p data-portrait-disclosure="" className="hero-portrait-disclosure type-caption">
          Illustrative portrait
        </p>
      ) : null}
    </div>
  );
}
