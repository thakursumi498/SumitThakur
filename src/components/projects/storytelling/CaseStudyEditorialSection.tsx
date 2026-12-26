import { createElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { CaseStudySectionBase } from "@/types";

export type SectionHeadingLevel = "h2" | "h3" | "h4";

const SUBHEADING_TAGS = { h2: "h3", h3: "h4", h4: "h5" } as const;

export function CaseStudySubheading({
  headingAs,
  className = "story-subtitle",
  children,
}: {
  headingAs: SectionHeadingLevel;
  className?: string;
  children: ReactNode;
}) {
  return createElement(SUBHEADING_TAGS[headingAs], { className }, children);
}

export interface SectionPresentation {
  section: CaseStudySectionBase & { type: string };
  anchor: string;
  headingAs: SectionHeadingLevel;
  number?: number;
  label: string;
}

interface SectionHeaderProps {
  id: string;
  heading: string;
  headingAs: SectionHeadingLevel;
  eyebrow?: string;
  description?: string;
  number?: number;
  align?: CaseStudySectionBase["align"];
}

export function CaseStudySectionHeader({
  id,
  heading,
  headingAs: Heading,
  eyebrow,
  description,
  number,
  align = "start",
}: SectionHeaderProps) {
  return (
    <header className="story-section-header story-grid" data-align={align}>
      {eyebrow || number !== undefined ? (
        <p className="story-section-label cs-eyebrow">
          {number !== undefined ? (
            <span aria-hidden="true">{String(number).padStart(2, "0")}</span>
          ) : null}
          {eyebrow}
        </p>
      ) : null}
      <div className="story-section-heading">
        <Heading id={id} className="story-title" data-story-reveal="">
          {heading}
        </Heading>
        {description ? (
          <p className="cs-body story-intro" data-story-reveal="">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  );
}

export function CaseStudyEditorialSection({
  section,
  anchor,
  headingAs,
  number,
  label,
  heading = section.heading?.trim() || label,
  children,
  wide = false,
  compact = false,
  className,
}: SectionPresentation & {
  heading?: string;
  children?: ReactNode;
  wide?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const eyebrow = section.eyebrow?.trim() || (heading === label ? undefined : label);
  const headingId = `${anchor}-title`;

  return (
    <section
      id={anchor}
      aria-labelledby={headingId}
      tabIndex={-1}
      data-cs-section-id={section.id}
      data-cs-section-type={section.type}
      data-cs-overview={section.type === "overview" ? "" : undefined}
      data-section-theme={section.theme && section.theme !== "inherit" ? section.theme : undefined}
      className={cn("cs-section cs-section--bordered story-section", className)}
      data-compact={compact || undefined}
    >
      <div className="cs-container">
        <CaseStudySectionHeader
          id={headingId}
          heading={heading}
          headingAs={headingAs}
          eyebrow={eyebrow === heading ? undefined : eyebrow}
          description={section.description}
          number={number}
          align={section.align}
        />
        {children ? (
          <div className="story-grid story-section-content" data-wide={wide || undefined}>
            <div className="story-section-body">{children}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function StoryParagraphs({ paragraphs }: { paragraphs?: readonly string[] }) {
  const content = paragraphs?.filter((paragraph) => paragraph.trim());
  if (!content?.length) return null;
  return (
    <div className="story-copy">
      {content.map((paragraph, index) => (
        <p key={index} className="cs-body">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

export function StoryFacts({ rows }: { rows: readonly { label: string; value?: ReactNode }[] }) {
  const content = rows.filter(({ value }) => value);
  if (!content.length) return null;
  return (
    <dl className="story-facts">
      {content.map(({ label, value }, index) => (
        <div key={index}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function StoryList({ items }: { items?: readonly string[] }) {
  const content = items?.filter((item) => item.trim());
  if (!content?.length) return null;
  return (
    <ul className="story-list">
      {content.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
