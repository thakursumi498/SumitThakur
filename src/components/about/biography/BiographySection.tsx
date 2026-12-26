"use client";

import { useMemo, useRef } from "react";
import { EditorialStatementSection } from "@/components/about/editorial";
import { useBiographyNavigation } from "@/hooks/useBiographyNavigation";
import type { PublishedBiographyData } from "@/types/biography";
import { cn } from "@/lib/utils";
import { BiographyChapter } from "./BiographyChapter";
import {
  BiographyChapterNavigation,
  BiographyMobileChapterIndex,
} from "./BiographyChapterNavigation";
import { BiographyConclusion } from "./BiographyConclusion";
import { BiographyHeader } from "./BiographyHeader";

export interface BiographySectionProps {
  biography: PublishedBiographyData;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  /** Optional prefix for chapter anchor IDs inside multi-specimen dev playgrounds */
  idPrefix?: string;
  disableMotion?: boolean;
  disableParallax?: boolean;
  disableTransition?: boolean;
  playImmediately?: boolean;
  className?: string;
}

/**
 * Complete Biography & Editorial Storytelling experience (Prompt 22).
 *
 * Strictly returns `null` when zero published approved chapters exist so public `/about`
 * never renders empty chapter shells or unapproved draft placeholders.
 */
export function BiographySection({
  biography,
  sectionId = "about-biography",
  headingAs = "h2",
  idPrefix = "",
  disableMotion = false,
  disableParallax = false,
  disableTransition = false,
  playImmediately = false,
  className,
}: BiographySectionProps) {
  const chaptersContainerRef = useRef<HTMLDivElement | null>(null);

  const chapterAnchorIds = useMemo(
    () =>
      biography.chapters.map((chapter) =>
        idPrefix ? `${idPrefix}-${chapter.slug}` : chapter.slug
      ),
    [biography.chapters, idPrefix]
  );

  const { activeSlug, navigateToChapter } = useBiographyNavigation({
    containerRef: chaptersContainerRef,
    chapterSlugs: chapterAnchorIds,
    enabled: biography.enabled && biography.chapters.length > 0,
  });

  if (!biography.enabled || biography.chapters.length === 0) {
    return null;
  }

  const headingId = `${sectionId}-heading`;
  const chapterHeadingAs = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-biography-section=""
      data-chapter-count={String(biography.chapters.length)}
      aria-labelledby={headingId}
      className={cn("bio-section", className)}
    >
      <BiographyHeader
        headingId={headingId}
        headingAs={headingAs}
        eyebrow={biography.heading.eyebrow}
        title={biography.heading.title}
        supportingParagraph={biography.heading.supportingParagraph}
        readingTime={biography.readingTime}
      />

      <div className="bio-container">
        {biography.showNavigation ? (
          <BiographyMobileChapterIndex
            chapters={biography.chapters}
            activeSlug={activeSlug}
            idPrefix={idPrefix}
            showNumbers={biography.showNumbers}
            onNavigateChapter={navigateToChapter}
          />
        ) : null}

        <div
          ref={chaptersContainerRef}
          className="bio-grid"
          data-has-nav={biography.showNavigation ? "true" : "false"}
        >
          {biography.showNavigation ? (
            <BiographyChapterNavigation
              chapters={biography.chapters}
              activeSlug={activeSlug}
              sectionRef={chaptersContainerRef}
              idPrefix={idPrefix}
              sticky={biography.stickyNavigation}
              showProgress={biography.showProgress}
              showNumbers={biography.showNumbers}
              disableMotion={disableMotion}
              onNavigateChapter={navigateToChapter}
            />
          ) : null}

          <div className="bio-chapters-flow">
            {biography.chapters.map((chapter) => {
              const anchorId = idPrefix ? `${idPrefix}-${chapter.slug}` : chapter.slug;
              return (
                <BiographyChapter
                  key={chapter.id}
                  chapter={chapter}
                  totalChapters={biography.chapters.length}
                  isActive={activeSlug === anchorId}
                  showNumbers={biography.showNumbers}
                  headingAs={chapterHeadingAs}
                  idPrefix={idPrefix}
                  disableMotion={disableMotion}
                  disableParallax={disableParallax}
                  disableTransition={disableTransition}
                  playImmediately={playImmediately}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Optional Full-Bleed Dark Charcoal Editorial Statement Break (#1C1D20) */}
      {biography.darkStatement ? (
        <EditorialStatementSection
          statement={biography.darkStatement}
          disableMotion={disableMotion}
        />
      ) : null}

      <BiographyConclusion
        conclusion={biography.conclusion}
        disableMotion={disableMotion}
        disableTransition={disableTransition}
      />
    </section>
  );
}
