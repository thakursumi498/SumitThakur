import { cn } from "@/lib/utils";

export interface BiographyChapterNumberProps {
  formattedNumber: string;
  chapterIndex: number;
  totalChapters: number;
  className?: string;
}

/**
 * Tabular chapter number derived dynamically from published chapters (Prompt 22 Section 17).
 * Exposes concise screen-reader context ("Chapter 2 of 6") without redundant decorative noise.
 */
export function BiographyChapterNumber({
  formattedNumber,
  chapterIndex,
  totalChapters,
  className,
}: BiographyChapterNumberProps) {
  return (
    <span className={cn("bio-chapter-number", className)}>
      <span aria-hidden="true">{formattedNumber}</span>
      <span className="sr-only">
        Chapter {chapterIndex} of {totalChapters}
      </span>
    </span>
  );
}
