"use client";

import type { MouseEvent } from "react";
import { cn } from "@/lib/utils";

export interface BiographyChapterLinkProps {
  href: string;
  formattedNumber: string;
  label: string;
  showNumbers?: boolean;
  isActive?: boolean;
  onSelect: (event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

/**
 * Native anchor link for same-page biography chapter navigation (Prompt 22 Sections 23–24).
 * Preserves native `#anchor` fallback, uses `aria-current="location"` on the active chapter,
 * and never triggers a full curved route transition.
 */
export function BiographyChapterLink({
  href,
  formattedNumber,
  label,
  showNumbers = true,
  isActive = false,
  onSelect,
  className,
}: BiographyChapterLinkProps) {
  return (
    <a
      href={href}
      onClick={onSelect}
      aria-current={isActive ? "location" : undefined}
      data-bio-nav-link=""
      className={cn("bio-nav-link", className)}
    >
      <span aria-hidden="true" className="bio-nav-dot" />
      {showNumbers ? (
        <span aria-hidden="true" className="bio-nav-num">
          {formattedNumber}
        </span>
      ) : null}
      <span>{label}</span>
    </a>
  );
}
