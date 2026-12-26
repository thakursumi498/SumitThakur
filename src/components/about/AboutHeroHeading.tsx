import type { RefObject } from "react";
import { cn } from "@/lib/utils";

export interface AboutHeroHeadingProps {
  headingRef?: RefObject<HTMLHeadingElement | null>;
  eyebrowRef?: RefObject<HTMLParagraphElement | null>;
  headingId?: string;
  headingAs?: "h1" | "h3";
  headline: string;
  eyebrow?: string | null;
  className?: string;
}

/**
 * Oversized editorial About hero headline (Prompt 21 Sections 10–13).
 * Preserves natural editorial wrapping (zero rigid <br> tags) and `display: flow-root`
 * so SplitText line masking produces zero cumulative layout shift.
 */
export function AboutHeroHeading({
  headingRef,
  eyebrowRef,
  headingId,
  headingAs = "h1",
  headline,
  eyebrow,
  className,
}: AboutHeroHeadingProps) {
  const HeadingTag = headingAs;

  return (
    <div className={cn("w-full", className)}>
      {eyebrow ? (
        <p ref={eyebrowRef} data-about-hero-eyebrow="" className="about-hero-eyebrow">
          {eyebrow}
        </p>
      ) : null}

      <HeadingTag
        ref={headingRef}
        id={headingId}
        data-about-hero-heading=""
        className="about-hero-heading"
      >
        {headline}
      </HeadingTag>
    </div>
  );
}
