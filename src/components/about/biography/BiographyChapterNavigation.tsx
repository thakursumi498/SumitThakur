"use client";

import { useRef, type MouseEvent, type RefObject } from "react";
import type { PublishedBiographyChapter } from "@/types/biography";
import { cn } from "@/lib/utils";
import { BiographyChapterLink } from "./BiographyChapterLink";
import { BiographyReadingProgress } from "./BiographyReadingProgress";

export interface BiographyChapterNavigationProps {
  chapters: readonly PublishedBiographyChapter[];
  activeSlug: string | null;
  sectionRef: RefObject<HTMLElement | null>;
  idPrefix?: string;
  sticky?: boolean;
  showProgress?: boolean;
  showNumbers?: boolean;
  disableMotion?: boolean;
  onNavigateChapter: (
    event: MouseEvent<HTMLAnchorElement>,
    anchorId: string,
    onAfterSelect?: () => void
  ) => void;
  className?: string;
}

/**
 * Desktop sticky chapter navigation sidebar with thin Electric Blue reading progress
 * (Prompt 22 Sections 21–25). Rendered only when published chapter count >= minimumChapters.
 */
export function BiographyChapterNavigation({
  chapters,
  activeSlug,
  sectionRef,
  idPrefix = "",
  sticky = true,
  showProgress = true,
  showNumbers = true,
  disableMotion = false,
  onNavigateChapter,
  className,
}: BiographyChapterNavigationProps) {
  if (chapters.length === 0) {
    return null;
  }

  return (
    <aside
      data-bio-nav-aside=""
      data-sticky={sticky ? "true" : "false"}
      className={cn("bio-nav-aside", className)}
    >
      <p className="bio-eyebrow mb-4">Chapters</p>
      <div className="bio-nav-shell">
        <BiographyReadingProgress
          sectionRef={sectionRef}
          enabled={showProgress && !disableMotion}
        />

        <nav aria-label="Biography chapters" className="w-full">
          <ol className="bio-nav-list">
            {chapters.map((chapter) => {
              const anchorId = idPrefix ? `${idPrefix}-${chapter.slug}` : chapter.slug;
              return (
                <li key={chapter.id}>
                  <BiographyChapterLink
                    href={`#${anchorId}`}
                    formattedNumber={chapter.formattedNumber}
                    label={chapter.navigationLabel}
                    showNumbers={showNumbers}
                    isActive={activeSlug === anchorId}
                    onSelect={(event) => onNavigateChapter(event, anchorId)}
                  />
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </aside>
  );
}

/**
 * Compact native expandable chapter index for mobile & tablet (< 1024px)
 * (Prompt 22 Section 26). Uses native `<details>` with zero scroll hijacking and
 * avoids duplicating desktop `<nav>` landmarks.
 */
export function BiographyMobileChapterIndex({
  chapters,
  activeSlug,
  idPrefix = "",
  showNumbers = true,
  onNavigateChapter,
}: Pick<
  BiographyChapterNavigationProps,
  "chapters" | "activeSlug" | "idPrefix" | "showNumbers" | "onNavigateChapter"
>) {
  const detailsRef = useRef<HTMLDetailsElement | null>(null);

  if (chapters.length === 0) {
    return null;
  }

  return (
    <details ref={detailsRef} data-bio-mobile-index="" className="bio-mobile-index">
      <summary className="bio-mobile-index-summary">
        <span>Chapters ({chapters.length})</span>
        <span aria-hidden="true" className="bio-mobile-index-chevron">
          ↓
        </span>
      </summary>
      <div role="region" aria-label="Biography chapter index">
        <ol className="bio-mobile-index-list">
          {chapters.map((chapter) => {
            const anchorId = idPrefix ? `${idPrefix}-${chapter.slug}` : chapter.slug;
            return (
              <li key={chapter.id}>
                <BiographyChapterLink
                  href={`#${anchorId}`}
                  formattedNumber={chapter.formattedNumber}
                  label={chapter.navigationLabel}
                  showNumbers={showNumbers}
                  isActive={activeSlug === anchorId}
                  onSelect={(event) =>
                    onNavigateChapter(event, anchorId, () => {
                      if (detailsRef.current) {
                        detailsRef.current.open = false;
                      }
                    })
                  }
                />
              </li>
            );
          })}
        </ol>
      </div>
    </details>
  );
}
