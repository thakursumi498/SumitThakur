"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Reveal, TextReveal } from "@/components/animations";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { TransitionLink } from "@/components/transitions";
import { ArrowDownRight, ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { personalMotionConfig } from "@/config/personal";
import { createPersonalStatementEmphasis, waitForFontsReady } from "@/lib/animations";
import type { PhilosophyPillarBlock, PublishedPersonalPhilosophy } from "@/types/personal";
import { cn } from "@/lib/utils";

export interface PersonalPhilosophySectionProps {
  philosophy: PublishedPersonalPhilosophy | null;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

function PhilosophyScrollStatement({
  text,
  supportingNote,
  enableScrollEmphasis,
  disableMotion,
}: {
  text: string;
  supportingNote?: string;
  enableScrollEmphasis: boolean;
  disableMotion: boolean;
}) {
  const statementRef = useRef<HTMLParagraphElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";

  useEffect(() => {
    const el = statementRef.current;
    if (!el || effectiveReduced || !enableScrollEmphasis) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !el.isConnected) return;
      try {
        cleanup = createPersonalStatementEmphasis(el, {
          theme: "dark",
          enableScrollEmphasis: true,
          simplified: isSimplified,
        });
      } catch {
        // Fail-open: crisp high-contrast white typography remains fully readable
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      cleanup = null;
    };
  }, [text, enableScrollEmphasis, effectiveReduced, isSimplified]);

  return (
    <div className="pi-philosophy-emphasis" data-philosophy-emphasis="">
      <p ref={statementRef} className="pi-philosophy-emphasis-text">
        {text}
      </p>
      {supportingNote ? <p className="pi-philosophy-emphasis-note">{supportingNote}</p> : null}
    </div>
  );
}

function PhilosophyPillarCard({
  pillar,
  subHeadingAs,
}: {
  pillar: PhilosophyPillarBlock;
  subHeadingAs: "h3" | "h4";
}) {
  const SubHeading = subHeadingAs;
  return (
    <article className="pi-pillar-card">
      {pillar.eyebrow ? <p className="pi-eyebrow pi-eyebrow--dark">{pillar.eyebrow}</p> : null}
      <SubHeading className="pi-pillar-heading">{pillar.headline}</SubHeading>
      <p className="pi-pillar-statement">{pillar.statement}</p>

      {pillar.themes && pillar.themes.length > 0 ? (
        <ul role="list" className="pi-pillar-tags">
          {pillar.themes.map((theme) => (
            <li key={theme} className="pi-pillar-tag">
              {theme}
            </li>
          ))}
        </ul>
      ) : null}

      {pillar.steps && pillar.steps.length > 0 ? (
        <ol role="list" className="pi-pillar-steps">
          {pillar.steps.map((step, idx) => (
            <li key={step.id} className="pi-pillar-step">
              <span className="pi-pillar-step-num" aria-hidden="true">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="pi-pillar-step-title">{step.title}</p>
                <p className="pi-pillar-step-desc">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
    </article>
  );
}

/**
 * Full-bleed Dark Charcoal (`#1C1D20`) Personal Philosophy, Manifesto & Engineering/Creative
 * Pillars section (Prompt 25 Sections 7–14 & 23–25).
 *
 * Strictly returns `null` when no owner-approved published philosophy exists.
 */
export function PersonalPhilosophySection({
  philosophy,
  sectionId = "philosophy",
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: PersonalPhilosophySectionProps) {
  if (!philosophy) {
    return null;
  }

  const headingId = `${sectionId}-heading`;
  const subHeadingAs = headingAs === "h2" ? "h3" : "h4";
  const pillars = [
    philosophy.engineeringPhilosophy,
    philosophy.creativePhilosophy,
    philosophy.problemSolvingPhilosophy,
  ].filter((item): item is PhilosophyPillarBlock => Boolean(item));

  return (
    <section
      id={sectionId}
      data-surface="dark"
      data-about-surface-band="dark"
      data-philosophy-section=""
      aria-labelledby={headingId}
      className={cn("pi-philosophy-section", className)}
    >
      <div className="about-container">
        <div className="pi-philosophy-top">
          <p className="pi-eyebrow pi-eyebrow--dark">{philosophy.sectionLabel}</p>
        </div>

        <div className="pi-philosophy-grid">
          <div className="pi-philosophy-headline-col">
            <div id={headingId}>
              <TextReveal
                as={headingAs}
                className="pi-philosophy-headline"
                duration={personalMotionConfig.philosophyHeadlineDuration}
                stagger={personalMotionConfig.philosophyHeadlineStagger}
                start="top 82%"
                disabled={disableMotion}
              >
                {philosophy.headline}
              </TextReveal>
            </div>
            <div className="pi-philosophy-arrow" aria-hidden="true">
              <ArrowDownRight className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
            </div>
          </div>

          {philosophy.supportingParagraphs.length > 0 ? (
            <div className="pi-philosophy-copy-col">
              <Reveal preset="subtle-text" start="top 84%" duration={0.72} disabled={disableMotion}>
                <div className="pi-philosophy-paragraphs">
                  {philosophy.supportingParagraphs.map((paragraph, index) => (
                    <p key={index} className="pi-philosophy-paragraph">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </Reveal>
            </div>
          ) : null}
        </div>

        {philosophy.highlightedStatement ? (
          <PhilosophyScrollStatement
            text={philosophy.highlightedStatement.text}
            supportingNote={philosophy.highlightedStatement.supportingNote}
            enableScrollEmphasis={philosophy.highlightedStatement.enableScrollEmphasis}
            disableMotion={disableMotion}
          />
        ) : null}

        {philosophy.manifesto.length > 0 ? (
          <div className="pi-manifesto" data-personal-manifesto="">
            <p className="pi-eyebrow pi-eyebrow--dark mb-6">Manifesto</p>
            <ol role="list" className="pi-manifesto-list">
              {philosophy.manifesto.map((item) => (
                <li key={item.id} className="pi-manifesto-row">
                  <span className="pi-manifesto-num" aria-hidden="true">
                    {item.formattedNumber}
                  </span>
                  <p className="pi-manifesto-statement">{item.statement}</p>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {pillars.length > 0 ? (
          <div
            className="pi-pillars-grid"
            data-pillar-count={String(pillars.length)}
            data-philosophy-pillars=""
          >
            {pillars.map((pillar) => (
              <PhilosophyPillarCard key={pillar.id} pillar={pillar} subHeadingAs={subHeadingAs} />
            ))}
          </div>
        ) : null}

        {philosophy.relatedProjects.length > 0 ? (
          <div className="pi-philosophy-projects">
            <p className="pi-eyebrow pi-eyebrow--dark">Applied in selected work</p>
            <ul role="list" className="pi-philosophy-project-list">
              {philosophy.relatedProjects.map((project) => (
                <li key={project.id}>
                  <CursorTarget as="span" mode="project" label="View" disabled={disableMotion}>
                    <TransitionLink
                      href={project.href}
                      transitionTitle={project.title}
                      disableTransition={disableTransition}
                      className="pi-dark-project-link"
                    >
                      <span>{project.title}</span>
                      <span className="pi-dark-project-cat">{project.category}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </TransitionLink>
                  </CursorTarget>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
