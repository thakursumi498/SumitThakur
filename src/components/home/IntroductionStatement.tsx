import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface IntroductionStatementProps {
  ref?: Ref<HTMLHeadingElement>;
  id?: string;
  as?: "h2" | "h3";
  statement: string;
  sectionLabel?: string;
  showSectionLabel?: boolean;
  className?: string;
}

/**
 * Primary oversized editorial introduction statement (Prompt 14 Sections 4, 9, 22, 28).
 * Renders semantic `<h2>` directly after the homepage hero `<h1>`, with natural responsive
 * line wrapping (no forced `<br>` tags) and optional quiet section label (off by default).
 */
export function IntroductionStatement({
  ref,
  id,
  as: HeadingTag = "h2",
  statement,
  sectionLabel,
  showSectionLabel = false,
  className,
}: IntroductionStatementProps) {
  return (
    <div className={cn("min-w-0", className)}>
      {showSectionLabel && sectionLabel ? (
        <p className="type-eyebrow mb-6 text-[var(--color-muted-dark-text)]">{sectionLabel}</p>
      ) : null}

      <HeadingTag ref={ref} id={id} data-intro-statement="" className="intro-statement">
        {statement}
      </HeadingTag>
    </div>
  );
}
