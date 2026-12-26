import type { BiographyReadingTime } from "@/types/biography";
import { cn } from "@/lib/utils";

export interface BiographyHeaderProps {
  headingId: string;
  headingAs?: "h2" | "h3";
  eyebrow: string;
  title: string;
  supportingParagraph?: string | null;
  readingTime?: BiographyReadingTime | null;
  className?: string;
}

/**
 * Biography Section Entry Header (Prompt 22 Section 13 & 45).
 * Opens cleanly beneath the About hero & introduction with a thin hairline rule,
 * eyebrow, optional calculated reading time, and editorial H2.
 */
export function BiographyHeader({
  headingId,
  headingAs = "h2",
  eyebrow,
  title,
  supportingParagraph,
  readingTime,
  className,
}: BiographyHeaderProps) {
  const HeadingTag = headingAs;

  return (
    <header data-bio-header="" className={cn("bio-header", className)}>
      <div className="bio-container">
        <div role="presentation" aria-hidden="true" className="bio-header-rule" />

        <div className="bio-header-meta">
          <p className="bio-eyebrow">{eyebrow}</p>
          {readingTime ? (
            <span
              className="bio-reading-time"
              title={`Estimated at ${readingTime.wordsPerMinute} words per minute across ${readingTime.wordCount} published words`}
            >
              {readingTime.label}
            </span>
          ) : null}
        </div>

        <HeadingTag id={headingId} className="bio-title">
          {title}
        </HeadingTag>

        {supportingParagraph ? <p className="bio-header-support">{supportingParagraph}</p> : null}
      </div>
    </header>
  );
}
