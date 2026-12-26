"use client";

import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Marquee, Reveal, TextReveal } from "@/components/animations";
import { AboutConclusionCurve, AboutContactButton } from "@/components/about/AboutConclusion";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { TransitionLink } from "@/components/transitions";
import { ArrowDownLeft, ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { SKILLS_CONCLUSION_RELATED_LINKS, skillsConfig, skillsMotionConfig } from "@/config/skills";
import { siteConfig } from "@/config/site";
import type { SkillsToServiceLink } from "@/lib/relationships/skillsServices";
import type { PublishedEngineeringCapability, PublishedTechnology } from "@/types/technology";
import { cn } from "@/lib/utils";
import { TechnologyIcon } from "./TechnologyIcon";

/**
 * Full-bleed Dark Charcoal (`#1C1D20`) Engineering Capabilities section
 * (Prompt 26 Sections 52–56). Strictly returns `null` when zero capabilities are published.
 */
export function EngineeringCapabilitiesSection({
  capabilities,
  capabilityServices,
  sectionId = "capabilities",
  headingAs = "h2",
  eyebrow = skillsConfig.capabilities.eyebrow,
  headline = skillsConfig.capabilities.headline,
  supportingStatement = skillsConfig.capabilities.supportingStatement,
  disableMotion = false,
  disableTransition = false,
  className,
}: {
  capabilities: readonly PublishedEngineeringCapability[];
  capabilityServices?: Readonly<Record<string, readonly SkillsToServiceLink[]>>;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  eyebrow?: string;
  headline?: string;
  supportingStatement?: string;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}) {
  if (!skillsConfig.capabilities.enabled || capabilities.length === 0) {
    return null;
  }

  const headingId = `${sectionId}-heading`;
  const ItemHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      id={sectionId}
      data-surface="dark"
      data-skills-capabilities=""
      aria-labelledby={headingId}
      className={cn("sk-capabilities-section", className)}
    >
      <div className="about-container">
        <div className="sk-capabilities-header">
          <div>
            <p className="sk-eyebrow sk-eyebrow--dark">{eyebrow}</p>
            <div id={headingId}>
              <TextReveal
                as={headingAs}
                className="sk-capabilities-heading"
                duration={skillsMotionConfig.capabilityRevealDuration}
                stagger={skillsMotionConfig.capabilityRevealStagger}
                start="top 84%"
                disabled={disableMotion}
              >
                {headline}
              </TextReveal>
            </div>
          </div>
          <p className="sk-capabilities-supporting">{supportingStatement}</p>
        </div>

        <ol role="list" className="sk-capabilities-list">
          {capabilities.map((cap) => (
            <li key={cap.id} className="sk-capability-row">
              <Reveal preset="subtle-text" start="top 88%" duration={0.72} disabled={disableMotion}>
                <article className="sk-capability-article">
                  <span className="sk-capability-num" aria-hidden="true">
                    {cap.formattedNumber}
                  </span>

                  <div className="sk-capability-body">
                    <div className="sk-capability-title-row">
                      <ItemHeading className="sk-capability-title">{cap.title}</ItemHeading>
                      <span className="sk-capability-cat">{cap.categoryTitle}</span>
                    </div>

                    <p className="sk-capability-desc">{cap.description}</p>

                    {cap.approvedEvidenceSummary ? (
                      <p className="sk-capability-evidence">{cap.approvedEvidenceSummary}</p>
                    ) : null}

                    {cap.technologies.length > 0 ? (
                      <ul
                        role="list"
                        className="sk-capability-techs"
                        aria-label="Related technologies"
                      >
                        {cap.technologies.map((t) => (
                          <li key={t.id} className="sk-capability-tech-chip">
                            {t.name}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {cap.relatedProjects.length > 0 ||
                    (capabilityServices?.[cap.id]?.length ?? 0) > 0 ? (
                      <div className="sk-capability-projects">
                        {cap.relatedProjects.map((project) => (
                          <CursorTarget
                            key={project.id}
                            as="span"
                            mode="project"
                            label="View"
                            disabled={disableMotion}
                          >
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
                        ))}
                        {(capabilityServices?.[cap.id] ?? []).map((svc) => (
                          <TransitionLink
                            key={svc.id}
                            href={svc.href}
                            transitionTitle="Services"
                            disableTransition={disableTransition}
                            className="pi-dark-project-link"
                          >
                            <span>Explore {svc.shortTitle}</span>
                            <span className="pi-dark-project-cat">Service</span>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0"
                              strokeWidth={ICON_STROKE_WIDTH}
                              aria-hidden="true"
                            />
                          </TransitionLink>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Quiet Off-White (`#F1F1F1`) Currently Exploring section (Prompt 26 Sections 57–58).
 * Clearly separates exploration from established project tools with zero fake progress bars.
 */
export function CurrentlyExploringSection({
  technologies,
  sectionId = "exploring",
  headingAs = "h2",
  eyebrow = skillsConfig.currentlyExploring.eyebrow,
  headline = skillsConfig.currentlyExploring.headline,
  supportingStatement = skillsConfig.currentlyExploring.supportingStatement,
  onSelectTechnology,
  disableMotion = false,
  className,
}: {
  technologies: readonly PublishedTechnology[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  eyebrow?: string;
  headline?: string;
  supportingStatement?: string;
  onSelectTechnology?: (tech: PublishedTechnology, trigger: HTMLElement | null) => void;
  disableMotion?: boolean;
  className?: string;
}) {
  if (!skillsConfig.currentlyExploring.enabled || technologies.length === 0) {
    return null;
  }

  const Heading = headingAs;
  const headingId = `${sectionId}-heading`;

  return (
    <section
      id={sectionId}
      data-surface="off-white"
      data-skills-exploring=""
      aria-labelledby={headingId}
      className={cn("sk-exploring-section", className)}
    >
      <div className="about-container">
        <div className="sk-exploring-header">
          <div>
            <p className="sk-eyebrow">{eyebrow}</p>
            <Heading id={headingId} className="sk-section-heading">
              {headline}
            </Heading>
          </div>
          <p className="sk-section-supporting">{supportingStatement}</p>
        </div>

        <ul role="list" className="sk-exploring-grid">
          {technologies.map((tech) => (
            <li key={tech.id} className="sk-exploring-item">
              <Reveal preset="subtle-text" start="top 88%" duration={0.65} disabled={disableMotion}>
                <div className="sk-exploring-card">
                  <div className="sk-exploring-card-top">
                    <TechnologyIcon
                      icon={tech.icon}
                      brandColor={tech.brandColor}
                      size="md"
                      surface="light"
                    />
                    <span className="sk-exploring-tag">Exploring</span>
                  </div>
                  <p className="sk-exploring-name">{tech.name}</p>
                  <p className="sk-exploring-desc">{tech.description}</p>
                  {onSelectTechnology ? (
                    <button
                      type="button"
                      className="sk-exploring-btn ds-link-underline"
                      onClick={(e) => onSelectTechnology(tech, e.currentTarget)}
                    >
                      <span>View notes</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </button>
                  ) : null}
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Optional Seamless Technology Logo Marquee reusing the global GSAP `Marquee` engine
 * (Prompt 26 Sections 59–60). Zero duplicate RAF tickers; pauses offscreen & on hidden tabs.
 */
export function TechnologyLogoMarquee({
  technologies,
  disableMotion = false,
  className,
}: {
  technologies: readonly PublishedTechnology[];
  disableMotion?: boolean;
  className?: string;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (technologies.length < 3) return null;

  return (
    <div className={cn("sk-marquee-section", className)} data-tech-logo-marquee="">
      <div className="about-container">
        <Marquee
          speed={skillsMotionConfig.marqueeSpeed}
          scrollDirectionAware={false}
          velocitySensitivity={0}
          pauseOnHover
          paused={effectiveReduced}
          showControl={!effectiveReduced}
        >
          <div className="sk-marquee-unit">
            {technologies.map((tech) => (
              <span key={tech.id} className="sk-marquee-item">
                <TechnologyIcon
                  icon={tech.icon}
                  brandColor={tech.brandColor}
                  size="md"
                  surface="light"
                />
                <span className="sk-marquee-label">{tech.name}</span>
              </span>
            ))}
          </div>
        </Marquee>
      </div>
    </div>
  );
}

/**
 * Honest, dignified editorial overview rendered on public `/skills` ONLY when `0`
 * owner-approved technologies exist in `src/data/technologies.ts` (Prompt 26 Section 68).
 *
 * Strictly grounded in Sumit Thakur's verified `siteConfig` positioning and verified
 * B.Tech AI & ML degree — zero fabricated tools, percentages, or empty filter bars.
 */
export function SkillsUnpublishedOverview({
  disableTransition = false,
}: {
  disableTransition?: boolean;
}) {
  const verifiedDisciplines = [
    {
      index: "01",
      title: "Full-Stack Web Engineering",
      summary:
        "End-to-end digital product engineering spanning interface architecture, typed application boundaries, and maintainable web systems.",
    },
    {
      index: "02",
      title: "AI & Workflow Automation",
      summary:
        "Conversational AI systems, business messaging workflows, and practical intelligent automation anchored by B.Tech AI & ML foundations.",
    },
    {
      index: "03",
      title: "SaaS Product Architecture",
      summary:
        "Structured platforms designed for operational clarity, multi-role workflows, and dependable day-to-day usage.",
    },
    {
      index: "04",
      title: "Creative Web Development",
      summary:
        "Editorial typography, tactile micro-interactions, accessible motion choreography, and responsive frontend craftsmanship.",
    },
  ] as const;

  return (
    <section
      id="engineering-focus"
      data-surface="light"
      data-skills-unpublished-overview=""
      aria-labelledby="skills-focus-heading"
      className="sk-overview-section"
    >
      <div className="about-container">
        <div className="sk-overview-header">
          <div>
            <p className="sk-eyebrow">Verified Engineering Scope</p>
            <h2 id="skills-focus-heading" className="sk-section-heading">
              Core disciplines.
            </h2>
          </div>
          <p className="sk-section-supporting">
            Individual technology entries and project-level stack breakdowns are published here only
            after direct verification alongside each case study. Meanwhile, explore{" "}
            {siteConfig.name}’s verified focus areas and published work below.
          </p>
        </div>

        <ol role="list" className="sk-overview-grid">
          {verifiedDisciplines.map((item) => (
            <li key={item.index} className="sk-overview-col">
              <span className="sk-overview-num" aria-hidden="true">
                {item.index}
              </span>
              <div className="sk-overview-rule" aria-hidden="true" />
              <h3 className="sk-overview-title">{item.title}</h3>
              <p className="sk-overview-desc">{item.summary}</p>
            </li>
          ))}
        </ol>

        <div className="sk-overview-links">
          <TransitionLink
            href="/work"
            transitionTitle="Work"
            disableTransition={disableTransition}
            className="ds-link-underline sk-overview-link"
          >
            <span>Inspect published work</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </TransitionLink>
          <TransitionLink
            href="/about#education"
            transitionTitle="About"
            disableTransition={disableTransition}
            className="ds-link-underline sk-overview-link"
          >
            <span>
              {`Academic foundation (${siteConfig.education.degree} in ${siteConfig.education.field})`}
            </span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}

/**
 * Cinematic Dark Charcoal (`#1C1D20`) Skills Conclusion reusing `AboutConclusionCurve`
 * and `CircularMagneticButton` (Prompt 26 Sections 70–71).
 */
export function SkillsConclusion({
  precedingSurface = "light",
  sectionId = "skills-connect",
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: {
  precedingSurface?: "light" | "off-white";
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}) {
  if (!skillsConfig.conclusion.enabled) return null;
  const headingId = `${sectionId}-heading`;

  return (
    <section
      id={sectionId}
      data-surface="dark"
      data-skills-conclusion=""
      aria-labelledby={headingId}
      className={cn("pi-conclusion-section", className)}
    >
      <AboutConclusionCurve precedingSurface={precedingSurface} disableMotion={disableMotion} />

      <div className="about-container pi-conclusion-body">
        <div className="pi-conclusion-top">
          <div className="pi-conclusion-headline-wrap">
            <p className="pi-eyebrow pi-eyebrow--dark">{skillsConfig.conclusion.sectionLabel}</p>
            <div id={headingId}>
              <TextReveal
                as={headingAs}
                className="pi-conclusion-headline"
                duration={skillsMotionConfig.conclusionHeadlineDuration}
                stagger={0.09}
                start="top 85%"
                disabled={disableMotion}
              >
                {skillsConfig.conclusion.headline}
              </TextReveal>
            </div>
            <p className="pi-conclusion-supporting">
              {skillsConfig.conclusion.supportingStatement}
            </p>
          </div>

          <div className="pi-conclusion-dir-arrow" aria-hidden="true">
            <ArrowDownLeft className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
          </div>
        </div>

        <div className="pi-conclusion-rule-row">
          <div className="pi-conclusion-rule" aria-hidden="true" />
          <div className="pi-conclusion-cta-slot">
            <AboutContactButton
              label={skillsConfig.conclusion.primaryCtaLabel}
              href={skillsConfig.conclusion.primaryCtaHref}
              transitionTitle={skillsConfig.conclusion.primaryCtaTransitionTitle}
              disableMotion={disableMotion}
              disableTransition={disableTransition}
            />
          </div>
        </div>

        <nav aria-label="Related portfolio sections" className="pi-related-nav">
          <p className="pi-eyebrow pi-eyebrow--dark mb-5">Continue exploring</p>
          <ul role="list" className="pi-related-grid">
            {SKILLS_CONCLUSION_RELATED_LINKS.map((dest) => (
              <li key={dest.id} className="pi-related-item">
                <TransitionLink
                  href={dest.href}
                  transitionTitle={dest.transitionTitle}
                  disableTransition={disableTransition}
                  className="pi-related-link group/rel"
                >
                  <span className="pi-related-link-head">
                    <span className="pi-related-link-label ds-link-underline">{dest.label}</span>
                    <ArrowUpRight
                      className="pi-related-link-arrow h-4 w-4 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="pi-related-link-desc">{dest.description}</span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
