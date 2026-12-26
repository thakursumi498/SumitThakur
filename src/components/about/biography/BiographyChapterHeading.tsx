import type { RefObject } from "react";
import { cn } from "@/lib/utils";
import { BiographyChapterNumber } from "./BiographyChapterNumber";

export interface BiographyChapterHeadingProps {
  metaRef?: RefObject<HTMLDivElement | null>;
  headingRef?: RefObject<HTMLHeadingElement | null>;
  headingId: string;
  headingAs?: "h3" | "h4";
  formattedNumber: string;
  chapterIndex: number;
  totalChapters: number;
  showNumbers?: boolean;
  eyebrow?: string;
  periodLabel?: string;
  title: string;
  className?: string;
}

/**
 * Editorial chapter header pairing tabular index, optional eyebrow/period, and oversized
 * responsive heading (`display: flow-root`, natural wrapping — Prompt 22 Section 18).
 */
export function BiographyChapterHeading({
  metaRef,
  headingRef,
  headingId,
  headingAs = "h3",
  formattedNumber,
  chapterIndex,
  totalChapters,
  showNumbers = true,
  eyebrow,
  periodLabel,
  title,
  className,
}: BiographyChapterHeadingProps) {
  const HeadingTag = headingAs;

  return (
    <header className={cn("w-full", className)}>
      <div ref={metaRef} className="bio-chapter-meta">
        {showNumbers ? (
          <BiographyChapterNumber
            formattedNumber={formattedNumber}
            chapterIndex={chapterIndex}
            totalChapters={totalChapters}
          />
        ) : null}

        {eyebrow ? <span className="bio-eyebrow">{eyebrow}</span> : null}

        {periodLabel ? (
          <span className="type-caption text-[var(--color-muted-dark-text)]">{periodLabel}</span>
        ) : null}
      </div>

      <HeadingTag
        ref={headingRef}
        id={headingId}
        data-bio-chapter-heading=""
        className="bio-chapter-heading"
      >
        {title}
      </HeadingTag>
    </header>
  );
}
