"use client";

import { useRef } from "react";
import {
  EditorialFullWidthImage,
  EditorialImage,
  EditorialImagePair,
  EditorialSplitLayout,
  EditorialTextLayout,
} from "@/components/about/editorial";
import { useBiographyAnimation } from "@/hooks/useBiographyAnimation";
import type { PublishedBiographyChapter } from "@/types/biography";
import { cn } from "@/lib/utils";
import { BiographyChapterHeading } from "./BiographyChapterHeading";
import { BiographyContentRenderer } from "./BiographyContentRenderer";
import { BiographyRelatedProject } from "./BiographyRelatedProject";
import { BiographyStatement } from "./BiographyStatement";

export interface BiographyChapterProps {
  chapter: PublishedBiographyChapter;
  totalChapters: number;
  isActive?: boolean;
  showNumbers?: boolean;
  headingAs?: "h3" | "h4";
  idPrefix?: string;
  disableMotion?: boolean;
  disableParallax?: boolean;
  disableTransition?: boolean;
  playImmediately?: boolean;
  className?: string;
}

/**
 * Renders a single sanitized published biography chapter using its validated editorial
 * layout variant (Variants A–F, Prompt 22 Section 16).
 */
export function BiographyChapter({
  chapter,
  totalChapters,
  isActive = false,
  showNumbers = true,
  headingAs = "h3",
  idPrefix = "",
  disableMotion = false,
  disableParallax = false,
  disableTransition = false,
  playImmediately = false,
  className,
}: BiographyChapterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const anchorId = idPrefix ? `${idPrefix}-${chapter.slug}` : chapter.slug;
  const headingId = `${anchorId}-heading`;

  useBiographyAnimation({
    sectionRef,
    headingRef,
    metaRef,
    bodyRef,
    disabled: disableMotion,
    playImmediately,
  });

  const proseContent = (
    <>
      <BiographyContentRenderer
        blocks={chapter.contentBlocks}
        disableMotion={disableMotion}
        disableParallax={disableParallax}
        disableTransition={disableTransition}
      />

      {chapter.statement && chapter.layout !== "statement" ? (
        <BiographyStatement statement={chapter.statement} disableMotion={disableMotion} />
      ) : null}

      <BiographyRelatedProject
        projects={chapter.relatedProjects}
        disableTransition={disableTransition}
      />
    </>
  );

  const renderLayoutBody = () => {
    switch (chapter.layout) {
      case "text-left-image-right":
        return (
          <EditorialSplitLayout
            direction="text-left"
            prose={proseContent}
            media={
              <EditorialImage
                media={chapter.media}
                disableMotion={disableMotion}
                disableParallax={disableParallax}
              />
            }
          />
        );

      case "image-left-text-right":
        return (
          <EditorialSplitLayout
            direction="image-left"
            prose={proseContent}
            media={
              <EditorialImage
                media={chapter.media}
                disableMotion={disableMotion}
                disableParallax={disableParallax}
              />
            }
          />
        );

      case "full-width-image":
        return (
          <>
            <EditorialTextLayout>{proseContent}</EditorialTextLayout>
            <EditorialFullWidthImage
              media={chapter.media}
              disableMotion={disableMotion}
              disableParallax={disableParallax}
            />
          </>
        );

      case "image-pair":
        return (
          <>
            <EditorialTextLayout>{proseContent}</EditorialTextLayout>
            <EditorialImagePair
              primary={chapter.media}
              secondary={chapter.secondaryMedia}
              ratio={chapter.imagePairRatio}
              disableMotion={disableMotion}
              disableParallax={disableParallax}
            />
          </>
        );

      case "statement":
        return (
          <>
            <BiographyStatement statement={chapter.statement} disableMotion={disableMotion} />
            {chapter.contentBlocks.length > 0 || chapter.relatedProjects.length > 0 ? (
              <EditorialTextLayout className="mt-6">{proseContent}</EditorialTextLayout>
            ) : null}
          </>
        );

      case "text-led":
      default:
        return <EditorialTextLayout>{proseContent}</EditorialTextLayout>;
    }
  };

  return (
    <section
      ref={sectionRef}
      id={anchorId}
      data-bio-chapter=""
      data-bio-chapter-slug={anchorId}
      data-bio-layout={chapter.layout}
      data-chapter-active={isActive ? "true" : "false"}
      aria-labelledby={headingId}
      className={cn("bio-chapter", className)}
    >
      <BiographyChapterHeading
        metaRef={metaRef}
        headingRef={headingRef}
        headingId={headingId}
        headingAs={headingAs}
        formattedNumber={chapter.formattedNumber}
        chapterIndex={chapter.chapterIndex}
        totalChapters={totalChapters}
        showNumbers={showNumbers}
        eyebrow={chapter.eyebrow}
        periodLabel={chapter.periodLabel}
        title={chapter.title}
      />

      <div ref={bodyRef} className="bio-chapter-body">
        {renderLayoutBody()}
      </div>
    </section>
  );
}
