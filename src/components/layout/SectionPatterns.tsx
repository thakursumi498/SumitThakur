import type { ReactNode } from "react";
import { DisplayHeading } from "@/components/typography/DisplayHeading";
import { EditorialText } from "@/components/typography/EditorialText";
import { SectionHeading } from "@/components/typography/SectionHeading";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { ContactButton } from "@/components/ui/CircularButton";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { cn } from "@/lib/utils";
import type { SurfaceTone } from "@/types";
import { Container } from "./Container";
import { FullBleed } from "./FullBleed";
import { Section, type SectionSpacing } from "./Section";
import { SplitSection, type SplitRatio } from "./SplitSection";
import { Stack } from "./Stack";

/** A. Editorial Introduction Section */
export interface EditorialIntroSectionProps {
  eyebrow?: string;
  index?: string;
  statement: string;
  description?: string;
  cta?: ReactNode;
  surface?: SurfaceTone;
  spacing?: SectionSpacing;
  className?: string;
}

export function EditorialIntroSection({
  eyebrow,
  index,
  statement,
  description,
  cta,
  surface = "off-white",
  spacing = "lg",
  className,
}: EditorialIntroSectionProps) {
  return (
    <Section surface={surface} spacing={spacing} className={className}>
      <Container>
        <Stack gap="lg">
          {eyebrow ? <Eyebrow index={index}>{eyebrow}</Eyebrow> : null}
          <SplitSection
            ratio="7-5"
            primary={
              <DisplayHeading as="h2" variant="statement">
                {statement}
              </DisplayHeading>
            }
            secondary={
              <Stack gap="lg" align="start" className="lg:pl-8">
                {description ? <EditorialText size="regular">{description}</EditorialText> : null}
                {cta}
              </Stack>
            }
          />
        </Stack>
      </Container>
    </Section>
  );
}

/** B. Split Content Section (Reversible Text + Media) */
export interface SplitContentSectionProps {
  eyebrow?: string;
  index?: string;
  title: string;
  body: ReactNode;
  media: ReactNode;
  reverseOnDesktop?: boolean;
  ratio?: SplitRatio;
  surface?: SurfaceTone;
  spacing?: SectionSpacing;
  className?: string;
}

export function SplitContentSection({
  eyebrow,
  index,
  title,
  body,
  media,
  reverseOnDesktop = false,
  ratio = "6-6",
  surface = "light",
  spacing = "lg",
  className,
}: SplitContentSectionProps) {
  return (
    <Section surface={surface} spacing={spacing} className={className}>
      <Container>
        <SplitSection
          ratio={ratio}
          reverseOnDesktop={reverseOnDesktop}
          align="center"
          primary={
            <Stack gap="md">
              {eyebrow ? <Eyebrow index={index}>{eyebrow}</Eyebrow> : null}
              <h2 className="type-section-heading text-[var(--color-text-primary)]">{title}</h2>
              <div className="type-body text-[var(--color-text-secondary)]">{body}</div>
            </Stack>
          }
          secondary={media}
        />
      </Container>
    </Section>
  );
}

/** C. Full-Bleed Media Section */
export interface FullBleedMediaSectionProps {
  media: ReactNode;
  caption?: string;
  controls?: ReactNode;
  surface?: SurfaceTone;
  spacing?: SectionSpacing;
  className?: string;
}

export function FullBleedMediaSection({
  media,
  caption,
  controls,
  surface = "off-white",
  spacing = "md",
  className,
}: FullBleedMediaSectionProps) {
  return (
    <Section surface={surface} spacing={spacing} className={className}>
      <FullBleed>{media}</FullBleed>
      {caption || controls ? (
        <Container className="mt-4 flex flex-wrap items-center justify-between gap-4">
          {caption ? (
            <p className="type-caption text-[var(--color-text-secondary)]">{caption}</p>
          ) : (
            <span />
          )}
          {controls}
        </Container>
      ) : null}
    </Section>
  );
}

/** D. Project Showcase Section */
export interface ProjectShowcaseSectionProps {
  eyebrow?: string;
  index?: string;
  title: string;
  description?: string;
  moreHref?: string;
  moreLabel?: string;
  children: ReactNode;
  surface?: SurfaceTone;
  spacing?: SectionSpacing;
  className?: string;
}

export function ProjectShowcaseSection({
  eyebrow = "Selected Work",
  index,
  title,
  description,
  moreHref = "/work",
  moreLabel = "View all projects",
  children,
  surface = "light",
  spacing = "lg",
  className,
}: ProjectShowcaseSectionProps) {
  return (
    <Section surface={surface} spacing={spacing} className={className}>
      <Container>
        <Stack gap="xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow={eyebrow}
              index={index}
              title={title}
              description={description}
            />
            {moreHref ? (
              <ArrowLink href={moreHref} direction="up-right" className="shrink-0">
                {moreLabel}
              </ArrowLink>
            ) : null}
          </div>
          {children}
        </Stack>
      </Container>
    </Section>
  );
}

/** E. Dark Contact CTA Section */
export interface DarkContactCtaSectionProps {
  eyebrow?: string;
  heading?: string;
  ctaLabel?: string;
  ctaHref?: string;
  contactInfo?: ReactNode;
  spacing?: SectionSpacing;
  className?: string;
}

export function DarkContactCtaSection({
  eyebrow = "Start a Conversation",
  heading = "Let's work together",
  ctaLabel = "Get in touch",
  ctaHref = "/contact",
  contactInfo,
  spacing = "lg",
  className,
}: DarkContactCtaSectionProps) {
  return (
    <Section surface="dark" spacing={spacing} className={className}>
      <Container>
        <Stack gap="xl">
          <div>
            {eyebrow ? <Eyebrow className="mb-5">{eyebrow}</Eyebrow> : null}
            <DisplayHeading as="h2" variant="page">
              {heading}
            </DisplayHeading>
          </div>

          <SectionDivider
            accentSlot={
              <ContactButton href={ctaHref} size="lg" variant="blue">
                {ctaLabel}
              </ContactButton>
            }
          />

          {contactInfo ? <div>{contactInfo}</div> : null}
        </Stack>
      </Container>
    </Section>
  );
}

/** F. Chronological Timeline Section */
export interface TimelineEntryItem {
  id: string;
  period: string;
  title: string;
  subtitle?: string;
  description: string;
  meta?: string;
}

export interface TimelineSectionProps {
  eyebrow?: string;
  index?: string;
  title: string;
  description?: string;
  entries: readonly TimelineEntryItem[];
  surface?: SurfaceTone;
  spacing?: SectionSpacing;
  className?: string;
}

export function TimelineSection({
  eyebrow = "Timeline",
  index,
  title,
  description,
  entries,
  surface = "off-white",
  spacing = "lg",
  className,
}: TimelineSectionProps) {
  return (
    <Section surface={surface} spacing={spacing} className={className}>
      <Container>
        <Stack gap="xl">
          <SectionHeading eyebrow={eyebrow} index={index} title={title} description={description} />

          <ol className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
            {entries.map((entry) => (
              <li
                key={entry.id}
                data-timeline-entry={entry.id}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <p className="type-meta text-[var(--color-text-secondary)] tabular-nums">
                    {entry.period}
                  </p>
                  {entry.meta ? (
                    <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                      {entry.meta}
                    </p>
                  ) : null}
                </div>
                <div className="md:col-span-8">
                  <h3 className="type-heading-md text-[var(--color-text-primary)]">
                    {entry.title}
                  </h3>
                  {entry.subtitle ? (
                    <p className="type-body-sm mt-1 text-[var(--color-text-secondary)]">
                      {entry.subtitle}
                    </p>
                  ) : null}
                  <p className={cn("type-body mt-4 text-[var(--color-text-secondary)]")}>
                    {entry.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Stack>
      </Container>
    </Section>
  );
}
