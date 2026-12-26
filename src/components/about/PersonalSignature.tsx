"use client";

import { useRef } from "react";
import { personalProfile } from "@/config/profile";
import { useSignatureAnimation } from "@/hooks/useSignatureAnimation";
import type { SignatureAsset } from "@/types/profile";
import { cn } from "@/lib/utils";
import { PersonalWordmark } from "./PersonalWordmark";

export interface PersonalSignatureProps {
  /** Approved standalone signature asset, or null to trigger fallbackMode */
  asset?: SignatureAsset | null;
  fallbackMode?: "wordmark" | "omit";
  wordmarkText?: string;
  /** Hide from screen readers when owner name is already visible in nearby introduction text */
  decorative?: boolean;
  disableMotion?: boolean;
  playImmediately?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Personal signature & wordmark component (Prompt 21 Sections 31–34).
 *
 * - Approved `stroke-svg`: authentic GSAP `stroke-dasharray`/`stroke-dashoffset` draw once on entry.
 * - Approved `filled-svg` or `raster`: clean masked horizontal reveal (never fake stroke drawing).
 * - Unapproved or missing asset: renders crisp `PersonalWordmark` (or omits cleanly if configured).
 */
export function PersonalSignature({
  asset = personalProfile.signature.asset,
  fallbackMode = personalProfile.signature.fallbackMode,
  wordmarkText = personalProfile.signature.wordmarkText,
  decorative = true,
  disableMotion = false,
  playImmediately = false,
  replayKey = 0,
  className,
}: PersonalSignatureProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  const hasApprovedStrokeSvg = Boolean(
    asset &&
    asset.approvedForPublication &&
    asset.assetType === "stroke-svg" &&
    asset.strokePaths &&
    asset.strokePaths.length > 0
  );

  const hasApprovedMediaAsset = Boolean(
    asset &&
    asset.approvedForPublication &&
    (asset.assetType === "filled-svg" || asset.assetType === "raster") &&
    asset.src
  );

  const shouldOmit = !hasApprovedStrokeSvg && !hasApprovedMediaAsset && fallbackMode === "omit";
  const animationMode = hasApprovedStrokeSvg ? "stroke-svg" : "masked";

  useSignatureAnimation({
    rootRef,
    mode: animationMode,
    enabled: !shouldOmit && !disableMotion && personalProfile.signature.animationEnabled,
    playImmediately,
    replayKey,
  });

  if (shouldOmit) {
    return null;
  }

  if (hasApprovedStrokeSvg && asset && asset.strokePaths) {
    return (
      <div
        ref={rootRef}
        data-personal-signature="stroke-svg"
        className={cn("about-signature-wrap", className)}
      >
        <figure className="about-signature-figure">
          <svg
            viewBox={asset.viewBox ?? `0 0 ${asset.width} ${asset.height}`}
            width={asset.width}
            height={asset.height}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : asset.alt}
            aria-hidden={decorative ? "true" : undefined}
            focusable="false"
            className="about-signature-svg"
          >
            {asset.strokePaths.map((d, idx) => (
              <path
                key={idx}
                data-signature-path=""
                d={d}
                stroke="currentColor"
                strokeWidth={asset.strokeWidth ?? 2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        </figure>
      </div>
    );
  }

  if (hasApprovedMediaAsset && asset && asset.src) {
    return (
      <div
        ref={rootRef}
        data-personal-signature={asset.assetType}
        className={cn("about-signature-wrap", className)}
      >
        <figure className="about-signature-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset.src}
            alt={decorative ? "" : asset.alt}
            aria-hidden={decorative ? "true" : undefined}
            width={asset.width}
            height={asset.height}
            loading="lazy"
            decoding="async"
            className="about-signature-img"
          />
        </figure>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      data-personal-signature="wordmark-fallback"
      className={cn("about-signature-wrap", className)}
    >
      <PersonalWordmark text={wordmarkText} decorative={decorative} />
    </div>
  );
}
