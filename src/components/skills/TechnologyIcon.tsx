"use client";

import { useState, type CSSProperties } from "react";
import type { TechnologyIconSpec } from "@/types/technology";
import { cn } from "@/lib/utils";

export interface TechnologyIconProps {
  icon: TechnologyIconSpec;
  brandColor?: string;
  size?: "sm" | "md" | "lg";
  /** Render official brand accent immediately instead of monochrome default */
  colorMode?: "monochrome" | "brand";
  /** Surface context for accessible dark-background brand tint selection */
  surface?: "light" | "dark";
  className?: string;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "sk-icon--sm",
  md: "sk-icon--md",
  lg: "sk-icon--lg",
};

/**
 * Canonical Technology Icon renderer (Prompt 26 Sections 21–22).
 *
 * - Renders inline minimal SVG vector geometry (`fill="currentColor"`), approved local SVG
 *   assets with graceful error fallback, or clean typographic monogram (`shortName`).
 * - Always `aria-hidden="true"` — technology names are always presented as real text.
 * - Zero heavy icon-pack imports in the client bundle.
 */
export function TechnologyIcon({
  icon,
  brandColor,
  size = "md",
  colorMode = "monochrome",
  surface = "light",
  className,
}: TechnologyIconProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const effectiveBrandColor = surface === "dark" ? (icon.darkBrandColor ?? brandColor) : brandColor;

  const style: CSSProperties = {
    ...(effectiveBrandColor ? { ["--sk-brand" as string]: effectiveBrandColor } : {}),
    ...(icon.darkBrandColor ? { ["--sk-brand-dark" as string]: icon.darkBrandColor } : {}),
  };

  if (icon.type === "local-svg" && icon.src && !imgFailed) {
    const resolvedSrc =
      surface === "dark" ? (icon.darkSrc ?? icon.src) : (icon.lightSrc ?? icon.src);
    return (
      <span
        aria-hidden="true"
        data-tech-icon="local-svg"
        data-color-mode={colorMode}
        data-surface={surface}
        style={style}
        className={cn("sk-icon", SIZE_CLASSES[size], className)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Approved local static SVG asset */}
        <img
          src={resolvedSrc}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  if (
    icon.type === "svg-path" &&
    ((icon.paths && icon.paths.length > 0) || (icon.strokePaths && icon.strokePaths.length > 0))
  ) {
    return (
      <span
        aria-hidden="true"
        data-tech-icon="svg-path"
        data-color-mode={colorMode}
        data-surface={surface}
        style={style}
        className={cn("sk-icon", SIZE_CLASSES[size], className)}
      >
        <svg
          viewBox={icon.viewBox ?? "0 0 24 24"}
          fill="none"
          focusable="false"
          className="sk-icon-svg"
        >
          {(icon.paths ?? []).map((d, idx) => (
            <path
              key={`f-${idx}`}
              d={d}
              fill="currentColor"
              fillRule="evenodd"
              clipRule="evenodd"
            />
          ))}
          {(icon.strokePaths ?? []).map((d, idx) => (
            <path
              key={`s-${idx}`}
              d={d}
              fill="none"
              stroke="currentColor"
              strokeWidth={icon.strokeWidth ?? 1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      data-tech-icon="monogram"
      data-color-mode={colorMode}
      data-surface={surface}
      style={style}
      className={cn("sk-icon sk-icon--monogram", SIZE_CLASSES[size], className)}
    >
      <span className="sk-icon-monogram-text">{icon.monogram}</span>
    </span>
  );
}
