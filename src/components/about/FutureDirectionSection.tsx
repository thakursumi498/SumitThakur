"use client";

import Image from "next/image";
import { Reveal, TextReveal } from "@/components/animations";
import { PersonalSignature } from "@/components/about/PersonalSignature";
import { ArrowDownRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { PublishedFutureDirection, PublishedPersonalStatement } from "@/types/personal";
import type { SignatureAsset } from "@/types/profile";
import { cn } from "@/lib/utils";

export interface FutureDirectionSectionProps {
  futureDirection: PublishedFutureDirection | null;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  className?: string;
}

/**
 * Quiet Off-White (`#F1F1F1`) Future Direction & Personal Ambitions section
 * (Prompt 25 Sections 49–51). Strictly returns `null` when unpublished.
 */
export function FutureDirectionSection({
  futureDirection,
  sectionId = "future",
  headingAs = "h2",
  disableMotion = false,
  className,
}: FutureDirectionSectionProps) {
  if (!futureDirection) {
    return null;
  }

  const headingId = `${sectionId}-heading`;
  const itemHeadingAs = headingAs === "h2" ? "h3" : "h4";
  const ItemHeading = itemHeadingAs;

  return (
    <section
      id={sectionId}
      data-surface="off-white"
      data-about-surface-band="light"
      data-future-direction-section=""
      aria-labelledby={headingId}
      className={cn("pi-future-section", className)}
    >
      <div className="about-container">
        <div className="pi-future-grid">
          <div className="pi-future-lead-col">
            <p className="pi-eyebrow">{futureDirection.sectionLabel}</p>
            <div id={headingId}>
              <TextReveal
                as={headingAs}
                className="pi-future-headline"
                duration={0.95}
                stagger={0.09}
                start="top 84%"
                disabled={disableMotion}
              >
                {futureDirection.headline}
              </TextReveal>
            </div>
            <div className="pi-future-arrow" aria-hidden="true">
              <ArrowDownRight className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
            </div>
          </div>

          <div className="pi-future-copy-col">
            <Reveal preset="subtle-text" start="top 86%" duration={0.7} disabled={disableMotion}>
              <div className="pi-future-paragraphs">
                {futureDirection.supportingParagraphs.map((paragraph, idx) => (
                  <p key={idx} className="pi-future-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            {futureDirection.photo ? (
              <figure className="pi-future-photo">
                <div
                  className="pi-future-photo-frame"
                  style={{
                    aspectRatio: `${futureDirection.photo.width} / ${futureDirection.photo.height}`,
                  }}
                >
                  <Image
                    src={futureDirection.photo.src}
                    alt={futureDirection.photo.alt}
                    width={futureDirection.photo.width}
                    height={futureDirection.photo.height}
                    sizes="(max-width: 1024px) 100vw, 560px"
                    loading="lazy"
                    unoptimized={futureDirection.photo.src.startsWith("data:")}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: futureDirection.photo.objectPosition }}
                  />
                </div>
                {futureDirection.photo.caption ? (
                  <figcaption className="pi-photo-caption">
                    <span className="pi-photo-caption-text">{futureDirection.photo.caption}</span>
                  </figcaption>
                ) : null}
              </figure>
            ) : null}
          </div>
        </div>

        {futureDirection.ambitions.length > 0 ? (
          <div className="pi-ambitions" data-personal-ambitions="">
            <p className="pi-eyebrow mb-6">Direction &amp; Ambitions</p>
            <ol role="list" className="pi-ambitions-grid">
              {futureDirection.ambitions.map((ambition) => (
                <li key={ambition.id} className="pi-ambition-item">
                  <span className="pi-ambition-num" aria-hidden="true">
                    {ambition.formattedNumber}
                  </span>
                  <ItemHeading className="pi-ambition-title">{ambition.title}</ItemHeading>
                  <p className="pi-ambition-desc">{ambition.description}</p>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export interface SignatureStatementProps {
  statement: PublishedPersonalStatement | null;
  signatureAsset?: SignatureAsset | null;
  sectionId?: string;
  disableMotion?: boolean;
  className?: string;
}

/**
 * Oversized editorial closing personal statement reusing Prompt 21's `PersonalSignature`
 * (approved SVG stroke draw or clean DM Sans wordmark fallback — never fake handwriting)
 * (Prompt 25 Sections 52–54).
 */
export function SignatureStatement({
  statement,
  signatureAsset,
  sectionId = "signature-statement",
  disableMotion = false,
  className,
}: SignatureStatementProps) {
  if (!statement) {
    return null;
  }

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-about-surface-band="light"
      data-signature-statement=""
      data-alignment={statement.alignment}
      aria-label="Personal signature statement"
      className={cn("pi-signature-section", className)}
    >
      <div className="about-container">
        <div
          className={cn(
            "pi-signature-inner",
            statement.alignment === "center" ? "pi-signature-inner--center" : undefined
          )}
        >
          <TextReveal
            as="p"
            className="pi-signature-quote"
            duration={0.95}
            stagger={0.09}
            start="top 85%"
            disabled={disableMotion}
          >
            {statement.statement}
          </TextReveal>

          {statement.accentLine ? (
            <p className="pi-signature-accent">{statement.accentLine}</p>
          ) : null}

          {statement.showSignature ? (
            <PersonalSignature
              asset={signatureAsset}
              decorative
              disableMotion={disableMotion}
              className="mt-8"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
