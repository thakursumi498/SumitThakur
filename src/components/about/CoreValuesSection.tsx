"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Reveal, TextReveal } from "@/components/animations";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { personalIdentityConfig, personalMotionConfig } from "@/config/personal";
import { ensureGsapRegistered, gsap, refreshScrollTrigger } from "@/lib/animations";
import type { PublishedPersonalValue, PublishedWorkingPrinciple } from "@/types/personal";
import { cn } from "@/lib/utils";

export interface CoreValuesSectionProps {
  values: readonly PublishedPersonalValue[];
  workingPrinciples?: readonly PublishedWorkingPrinciple[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  sectionLabel?: string;
  headline?: string;
  supportingCopy?: string;
  expandable?: boolean;
  allowMultipleExpanded?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

function CoreValueRowItem({
  value,
  itemHeadingAs,
  isExpanded,
  isEnhanced,
  expandable,
  disableMotion,
  disableTransition,
  onToggle,
}: {
  value: PublishedPersonalValue;
  itemHeadingAs: "h3" | "h4";
  isExpanded: boolean;
  isEnhanced: boolean;
  expandable: boolean;
  disableMotion: boolean;
  disableTransition: boolean;
  onToggle: (id: string) => void;
}) {
  const ItemHeading = itemHeadingAs;
  const reactId = useId();
  const panelId = `value-panel-${value.slug}-${reactId}`;
  const buttonId = `value-btn-${value.slug}-${reactId}`;

  const panelRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const hasHydratedRef = useRef(false);

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isInteractive = expandable && value.hasExpandableDetails;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !isInteractive) return;
    // Remove collapsed panels cleanly from keyboard Tab order and assistive tech
    panel.inert = isEnhanced && !isExpanded;
  }, [isInteractive, isEnhanced, isExpanded]);

  useEffect(() => {
    if (!isInteractive || !isEnhanced) return;
    const panel = panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;

    // On initial mount, snap instantaneously without animating closed or open.
    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true;
      gsap.set(panel, {
        height: isExpanded ? "auto" : 0,
        opacity: isExpanded ? 1 : 0,
        visibility: isExpanded ? "visible" : "hidden",
        overflow: "hidden",
      });
      gsap.set(inner, { y: 0, opacity: isExpanded ? 1 : 0 });
      return;
    }

    ensureGsapRegistered();
    gsap.killTweensOf([panel, inner]);

    if (effectiveReduced) {
      gsap.set(panel, {
        height: isExpanded ? "auto" : 0,
        opacity: isExpanded ? 1 : 0,
        visibility: isExpanded ? "visible" : "hidden",
        overflow: "hidden",
      });
      gsap.set(inner, { y: 0, opacity: isExpanded ? 1 : 0 });
      refreshScrollTrigger();
      return;
    }

    if (isExpanded) {
      const targetHeight = inner.scrollHeight;
      gsap.fromTo(
        panel,
        {
          height: panel.getBoundingClientRect().height,
          opacity: 1,
          visibility: "visible",
          overflow: "hidden",
        },
        {
          height: targetHeight,
          duration: personalMotionConfig.valueExpandDuration,
          ease: "power3.inOut",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(panel, { height: "auto", overflow: "visible", visibility: "visible" });
            refreshScrollTrigger();
          },
        }
      );
      gsap.fromTo(
        inner,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: personalMotionConfig.valueExpandDuration * 0.85,
          delay: 0.06,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform",
        }
      );
    } else {
      gsap.to(inner, {
        opacity: 0,
        y: -6,
        duration: personalMotionConfig.valueCollapseDuration * 0.6,
        ease: "power2.in",
        overwrite: "auto",
      });
      gsap.to(panel, {
        height: 0,
        opacity: 0,
        overflow: "hidden",
        duration: personalMotionConfig.valueCollapseDuration,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(panel, { visibility: "hidden" });
          refreshScrollTrigger();
        },
      });
    }
  }, [isExpanded, isInteractive, isEnhanced, effectiveReduced]);

  const detailsMarkup = (
    <div className="pi-value-details-inner" ref={innerRef}>
      {value.description ? <p className="pi-value-description">{value.description}</p> : null}

      {value.practicalApplication ? (
        <p className="pi-value-application">
          <span className="pi-value-application-label">In practice — </span>
          {value.practicalApplication}
        </p>
      ) : null}

      {value.relatedProjects.length > 0 || value.relatedExperiences.length > 0 ? (
        <div className="pi-value-links">
          {value.relatedProjects.map((project) => (
            <CursorTarget key={project.id} as="span" mode="project" label="View">
              <TransitionLink
                href={project.href}
                transitionTitle={project.title}
                disableTransition={disableTransition}
                className="ds-link-underline pi-value-ref-link"
              >
                <span>{project.title}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </CursorTarget>
          ))}
          {value.relatedExperiences.map((exp) => (
            <TransitionLink
              key={exp.id}
              href={exp.href}
              transitionTitle="Experience"
              disableTransition={disableTransition}
              className="ds-link-underline pi-value-ref-link"
            >
              <span>
                {exp.roleTitle} · {exp.companyName}
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </TransitionLink>
          ))}
        </div>
      ) : null}
    </div>
  );

  if (!isInteractive) {
    return (
      <li className="pi-value-row pi-value-row--static" data-value-row={value.slug}>
        <div className="pi-value-row-header">
          <span className="pi-value-num" aria-hidden="true">
            {value.formattedNumber}
          </span>
          <div className="pi-value-main">
            <ItemHeading className="pi-value-title">{value.title}</ItemHeading>
            <p className="pi-value-short">{value.shortStatement}</p>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li
      className="pi-value-row pi-value-row--interactive"
      data-value-row={value.slug}
      data-expanded={isExpanded ? "true" : "false"}
      data-reduced={effectiveReduced ? "true" : "false"}
    >
      <ItemHeading className="pi-value-heading-reset">
        <button
          id={buttonId}
          type="button"
          className="pi-value-trigger"
          aria-expanded={isEnhanced ? isExpanded : true}
          aria-controls={panelId}
          onClick={() => onToggle(value.id)}
        >
          <span className="pi-value-num" aria-hidden="true">
            {value.formattedNumber}
          </span>
          <span className="pi-value-trigger-copy">
            <span className="pi-value-title">{value.title}</span>
            <span className="pi-value-short">{value.shortStatement}</span>
          </span>
          <span className="pi-value-toggle-icon" aria-hidden="true">
            <span className="pi-value-toggle-bar pi-value-toggle-bar--h" />
            <span className="pi-value-toggle-bar pi-value-toggle-bar--v" />
          </span>
        </button>
      </ItemHeading>

      <div
        id={panelId}
        ref={panelRef}
        role="region"
        aria-labelledby={buttonId}
        hidden={isEnhanced ? !isExpanded && effectiveReduced : false}
        className="pi-value-panel"
        data-accordion-enhanced={isEnhanced ? "true" : "false"}
      >
        {detailsMarkup}
      </div>
    </li>
  );
}

/**
 * Dennis-inspired 3-column numbered Working Principles composition (Prompt 25 Sections 26–27).
 */
export function WorkingPrinciples({
  principles,
  headingAs = "h3",
  sectionLabel = personalIdentityConfig.workingPrinciples.sectionLabel,
  headline = personalIdentityConfig.workingPrinciples.headline,
  disableMotion = false,
  disableTransition = false,
  className,
}: {
  principles: readonly PublishedWorkingPrinciple[];
  headingAs?: "h2" | "h3";
  sectionLabel?: string;
  headline?: string;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}) {
  if (principles.length === 0) return null;

  const Heading = headingAs;
  const ItemHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <div className={cn("pi-principles-block", className)} data-working-principles="">
      <div className="pi-principles-header">
        <p className="pi-eyebrow">{sectionLabel}</p>
        <Heading className="pi-principles-heading">{headline}</Heading>
      </div>

      <ol role="list" className="pi-principles-grid">
        {principles.map((item) => (
          <li key={item.id} className="pi-principle-col">
            <Reveal preset="subtle-text" start="top 88%" duration={0.65} disabled={disableMotion}>
              <div className="pi-principle-meta">
                <span className="pi-principle-num" aria-hidden="true">
                  {item.formattedNumber}
                </span>
                <span className="pi-principle-cat">{item.categoryLabel}</span>
              </div>
              <div className="pi-principle-rule" aria-hidden="true" />
              <ItemHeading className="pi-principle-title">{item.title}</ItemHeading>
              <p className="pi-principle-desc">{item.description}</p>
              {item.practicalExample ? (
                <p className="pi-principle-example">{item.practicalExample}</p>
              ) : null}
              {item.relatedProjects.length > 0 ? (
                <div className="pi-principle-links">
                  {item.relatedProjects.map((project) => (
                    <TransitionLink
                      key={project.id}
                      href={project.href}
                      transitionTitle={project.title}
                      disableTransition={disableTransition}
                      className="ds-link-underline pi-value-ref-link"
                    >
                      <span>{project.title}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </TransitionLink>
                  ))}
                </div>
              ) : null}
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Editorial Core Values & Working Principles section on Pure White (`#FFFFFF`) canvas
 * (Prompt 25 Sections 15–22 & 26–27).
 *
 * Strictly returns `null` when zero published values and zero working principles exist.
 */
export function CoreValuesSection({
  values,
  workingPrinciples = [],
  sectionId = "values",
  headingAs = "h2",
  sectionLabel = personalIdentityConfig.values.sectionLabel,
  headline = personalIdentityConfig.values.headline,
  supportingCopy = personalIdentityConfig.values.supportingCopy,
  expandable = personalIdentityConfig.values.expandable,
  allowMultipleExpanded = personalIdentityConfig.values.allowMultipleExpanded,
  disableMotion = false,
  disableTransition = false,
  className,
}: CoreValuesSectionProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const isEnhanced = useIsHydrated();

  const handleToggle = useCallback(
    (id: string) => {
      setExpandedIds((prev) => {
        const isOpen = prev.includes(id);
        if (isOpen) {
          return prev.filter((item) => item !== id);
        }
        return allowMultipleExpanded ? [...prev, id] : [id];
      });
    },
    [allowMultipleExpanded]
  );

  if (values.length === 0 && workingPrinciples.length === 0) {
    return null;
  }

  const headingId = `${sectionId}-heading`;
  const itemHeadingAs = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-about-surface-band="light"
      data-core-values-section=""
      aria-labelledby={values.length > 0 ? headingId : undefined}
      aria-label={values.length === 0 ? "Working principles" : undefined}
      className={cn("pi-values-section", className)}
    >
      <div className="about-container">
        {values.length > 0 ? (
          <div className="pi-values-grid">
            <div className="pi-values-header-col">
              <p className="pi-eyebrow">{sectionLabel}</p>
              <div id={headingId}>
                <TextReveal
                  as={headingAs}
                  className="pi-section-heading"
                  duration={personalMotionConfig.valueRevealDuration}
                  stagger={personalMotionConfig.valueStagger}
                  start="top 84%"
                  disabled={disableMotion}
                >
                  {headline}
                </TextReveal>
              </div>
              {supportingCopy ? <p className="pi-section-supporting">{supportingCopy}</p> : null}
            </div>

            <div className="pi-values-list-col">
              <ol role="list" className="pi-values-list">
                {values.map((val) => (
                  <CoreValueRowItem
                    key={val.id}
                    value={val}
                    itemHeadingAs={itemHeadingAs}
                    isExpanded={expandedIds.includes(val.id)}
                    isEnhanced={isEnhanced}
                    expandable={expandable}
                    disableMotion={disableMotion}
                    disableTransition={disableTransition}
                    onToggle={handleToggle}
                  />
                ))}
              </ol>
            </div>
          </div>
        ) : null}

        {workingPrinciples.length > 0 ? (
          <WorkingPrinciples
            principles={workingPrinciples}
            headingAs={values.length > 0 ? "h3" : headingAs}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
            className={values.length > 0 ? "mt-24 lg:mt-32" : undefined}
          />
        ) : null}
      </div>
    </section>
  );
}
