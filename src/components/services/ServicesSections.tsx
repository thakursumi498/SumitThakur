"use client";

import Image from "next/image";
import { AboutConclusionCurve, AboutContactButton } from "@/components/about/AboutConclusion";
import { Reveal, TextReveal } from "@/components/animations";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { StatusIndicator } from "@/components/shared/StatusIndicator";
import { TransitionLink } from "@/components/transitions";
import { ArrowDownLeft, ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { personalProfile } from "@/config/profile";
import { servicesConfig } from "@/config/services";
import { siteConfig } from "@/config/site";
import type { ContactPortraitData } from "@/types/contact";
import type { PublishedService, PublishedServiceProject } from "@/types/service";
import { cn } from "@/lib/utils";
import { ServiceVisualShowcase } from "./ServiceVisualShowcase";

/**
 * 30% / 70% Editorial Service Introduction Section (Prompt 28 Section 20).
 */
export function ServicesIntroduction({
  eyebrow = servicesConfig.introduction.eyebrow,
  statement = servicesConfig.introduction.statement,
  headingAs = "h2",
  disableMotion = false,
}: {
  eyebrow?: string;
  statement?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const Heading = headingAs;

  return (
    <section
      data-surface="light"
      data-services-introduction=""
      aria-labelledby="srv-intro-heading"
      className="srv-intro-section"
    >
      <div className="about-container">
        <div className="srv-intro-grid">
          <p className="srv-eyebrow">{eyebrow}</p>
          <Reveal disabled={effectiveReduced} distance={22} duration={0.75}>
            <Heading id="srv-intro-heading" className="srv-intro-statement">
              {statement}
            </Heading>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/**
 * Dark Charcoal Featured Service Spotlight (Prompt 28 Sections 53–55 & 62).
 * Renders strictly when an owner-approved `featured` service exists.
 */
export function FeaturedServiceSpotlight({
  service,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
}: {
  service: PublishedService | null;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (!service) return null;

  const headingId = `featured-service-${service.slug}`;

  return (
    <section
      data-surface="dark"
      data-header-theme="dark"
      data-featured-service=""
      aria-labelledby={headingId}
      className="srv-featured-section"
    >
      <AboutConclusionCurve precedingSurface="light" disableMotion={effectiveReduced} />

      <div className="about-container srv-featured-inner">
        <div className="srv-featured-grid">
          <div className="srv-featured-left">
            <p className="srv-eyebrow srv-eyebrow--dark">
              Featured discipline · {service.formattedNumber}
            </p>
            <div id={headingId}>
              <TextReveal
                as={headingAs}
                className="srv-featured-heading"
                duration={1.0}
                stagger={0.09}
                disabled={effectiveReduced}
              >
                {service.title}
              </TextReveal>
            </div>
            <p className="srv-featured-desc">{service.description}</p>

            {service.capabilities.length > 0 ? (
              <ul role="list" className="srv-featured-caps">
                {service.capabilities.map((cap) => (
                  <li key={cap.id} className="srv-featured-cap-pill">
                    {cap.title}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="srv-featured-actions">
              <AboutContactButton
                label="Let's talk"
                href={service.contactHref}
                transitionTitle="Contact"
                disableMotion={effectiveReduced}
                disableTransition={disableTransition}
              />

              {service.relatedProjects[0] ? (
                <TransitionLink
                  href={service.relatedProjects[0].href}
                  transitionTitle={service.relatedProjects[0].title}
                  disableTransition={disableTransition}
                  className="srv-featured-project-link"
                >
                  <span>See {service.relatedProjects[0].title}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </TransitionLink>
              ) : null}
            </div>
          </div>

          <div className="srv-featured-right">
            <ServiceVisualShowcase service={service} surface="dark" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Editorial Related Work Showcase (Prompt 28 Section 58).
 * Displays actual verified published projects linking cleanly to `/work/[slug]` & `/work`.
 */
export function ServicesRelatedWork({
  projects,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
}: {
  projects: readonly PublishedServiceProject[];
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (projects.length === 0) return null;

  const Heading = headingAs;
  const cardHeadingAs = headingAs === "h2" ? "h3" : "h4";
  const CardHeading = cardHeadingAs;

  return (
    <section
      data-surface="light"
      data-services-related-work=""
      aria-labelledby="srv-related-work-heading"
      className="srv-work-section"
    >
      <div className="about-container">
        <div className="srv-work-header">
          <div>
            <p className="srv-eyebrow">{servicesConfig.relatedWork.eyebrow}</p>
            <Heading id="srv-related-work-heading" className="srv-section-heading">
              {servicesConfig.relatedWork.headline}
            </Heading>
          </div>
          <TransitionLink
            href="/work"
            transitionTitle="Work"
            disableTransition={disableTransition}
            className="ds-link-underline srv-work-all-link"
          >
            <span>{servicesConfig.relatedWork.ctaLabel}</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </TransitionLink>
        </div>

        <ul role="list" className="srv-work-grid">
          {projects.map((project, idx) => (
            <li key={project.id} className="srv-work-item">
              <CursorTarget mode="project" label="View" as="div" disabled={effectiveReduced}>
                <TransitionLink
                  href={project.href}
                  transitionTitle={project.title}
                  disableTransition={disableTransition}
                  className="srv-work-card"
                >
                  <div className="srv-work-thumb">
                    {project.thumbnailSrc ? (
                      <Image
                        src={project.thumbnailSrc}
                        alt={`${project.title} — ${project.category}`}
                        fill
                        sizes="(max-width: 767px) 100vw, 48vw"
                        className="srv-work-thumb-img object-cover"
                      />
                    ) : (
                      <div className="srv-work-thumb-fallback" aria-hidden="true">
                        <span className="srv-work-thumb-num">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="srv-work-thumb-cat">{project.category}</span>
                      </div>
                    )}
                  </div>
                  <div className="srv-work-meta">
                    <div>
                      <CardHeading className="srv-work-title">{project.title}</CardHeading>
                      <p className="srv-work-cat">{project.category}</p>
                    </div>
                    <ArrowUpRight
                      className="srv-work-arrow h-4 w-4 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </div>
                </TransitionLink>
              </CursorTarget>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Honest Editorial Focus Overview rendered on public `/services` ONLY when `0`
 * commercial services are owner-approved (Prompt 28 Sections 93–95).
 *
 * Strictly grounded in Sumit Thakur's verified `siteConfig` positioning & education —
 * zero fabricated commercial packages, pricing, guarantees, or fake availability.
 */
export function ServicesUnpublishedOverview({
  sectionId = "services-index",
  headingAs = "h2",
  disableTransition = false,
}: {
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableTransition?: boolean;
}) {
  const Heading = headingAs;
  const ColHeading = headingAs === "h2" ? "h3" : "h4";

  const verifiedFocusAreas = [
    {
      index: "01",
      title: "Full-Stack Web Engineering",
      summary:
        "Designing and building cohesive frontend interfaces, typed application boundaries, and dependable server workflows.",
    },
    {
      index: "02",
      title: "AI & Practical Automation",
      summary:
        "Integrating conversational interfaces, workflow pipelines, and applied AI tools grounded in B.Tech AI & ML study.",
    },
    {
      index: "03",
      title: "Digital Product Foundations",
      summary:
        "Structuring multi-role web platforms and operational dashboards with clarity, maintainability, and responsive craft.",
    },
    {
      index: "04",
      title: "Creative Frontend Craft",
      summary:
        "Editorial typography, accessible interaction systems, and measured motion choreography built for modern browsers.",
    },
  ] as const;

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-services-unpublished-overview=""
      aria-labelledby="srv-focus-heading"
      className="srv-overview-section"
    >
      <div className="about-container">
        <div className="srv-overview-header">
          <div>
            <p className="srv-eyebrow">Independent Engineering Focus</p>
            <Heading id="srv-focus-heading" className="srv-section-heading">
              How I approach building.
            </Heading>
          </div>
          <p className="srv-overview-supporting">
            Detailed commercial engagement scopes and deliverables are published here only after
            direct confirmation. Meanwhile, explore {siteConfig.name}’s verified technical focus,
            published case studies, and direct contact options below.
          </p>
        </div>

        <ol role="list" className="srv-overview-grid">
          {verifiedFocusAreas.map((item) => (
            <li key={item.index} className="srv-overview-col">
              <span className="srv-overview-num" aria-hidden="true">
                {item.index}
              </span>
              <div className="srv-overview-rule" aria-hidden="true" />
              <ColHeading className="srv-overview-title">{item.title}</ColHeading>
              <p className="srv-overview-desc">{item.summary}</p>
            </li>
          ))}
        </ol>

        <div className="srv-overview-links">
          <TransitionLink
            href="/skills"
            transitionTitle="Skills"
            disableTransition={disableTransition}
            className="ds-link-underline srv-overview-link"
          >
            <span>
              Explore technical disciplines
              <ArrowUpRight
                className="ml-1.5 inline h-4 w-4 shrink-0 align-[-0.18em]"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </span>
          </TransitionLink>
          <TransitionLink
            href="/about"
            transitionTitle="About"
            disableTransition={disableTransition}
            className="ds-link-underline srv-overview-link"
          >
            <span>
              Read background &amp; academic foundation
              <ArrowUpRight
                className="ml-1.5 inline h-4 w-4 shrink-0 align-[-0.18em]"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </span>
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}

/**
 * Cinematic Dark Charcoal Contact Transition reusing `AboutConclusionCurve` &
 * `AboutContactButton` (Prompt 28 Sections 69–70).
 */
export function ServicesContactTransition({
  precedingSurface = "light",
  portrait,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: {
  precedingSurface?: "light" | "off-white";
  portrait?: ContactPortraitData | null;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const availability = personalProfile.availability;
  const resolvedAvailabilityStatus =
    availability.visible && availability.state !== "unconfigured" ? availability.state : "hidden";

  return (
    <section
      id="services-contact"
      data-surface="dark"
      data-header-theme="dark"
      data-services-contact=""
      aria-labelledby="srv-contact-heading"
      className={cn("pi-conclusion-section", className)}
    >
      <AboutConclusionCurve precedingSurface={precedingSurface} disableMotion={effectiveReduced} />

      <div className="about-container pi-conclusion-body">
        <div className="pi-conclusion-top">
          <div className="pi-conclusion-headline-wrap">
            <p className="pi-eyebrow pi-eyebrow--dark">
              {servicesConfig.contactTransition.eyebrow}
            </p>
            <div className="srv-contact-headline-cluster">
              {portrait ? (
                <div className="srv-contact-portrait" aria-hidden="true">
                  <Image
                    src={portrait.src}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 56px, 92px"
                    placeholder={portrait.blurDataURL ? "blur" : undefined}
                    blurDataURL={portrait.blurDataURL}
                    className="object-cover object-top"
                  />
                </div>
              ) : null}
              <div id="srv-contact-heading">
                <TextReveal
                  as={headingAs}
                  className="pi-conclusion-headline"
                  duration={1.0}
                  stagger={0.09}
                  start="top 85%"
                  disabled={effectiveReduced}
                >
                  {servicesConfig.contactTransition.headline}
                </TextReveal>
              </div>
            </div>
            <p className="pi-conclusion-supporting">
              {servicesConfig.contactTransition.supportingCopy}
            </p>
            {resolvedAvailabilityStatus !== "hidden" && availability.label ? (
              <div className="mt-6">
                <StatusIndicator
                  status={resolvedAvailabilityStatus}
                  label={availability.label}
                  pulse={!effectiveReduced}
                  paused={effectiveReduced}
                  tone="hero"
                />
              </div>
            ) : null}
          </div>

          <div className="pi-conclusion-dir-arrow" aria-hidden="true">
            <ArrowDownLeft className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
          </div>
        </div>

        {/* Hairline rule intersected cleanly by the Electric Blue CircularMagneticButton */}
        <div className="pi-conclusion-rule-row">
          <div className="pi-conclusion-rule" aria-hidden="true" />
          <div className="pi-conclusion-cta-slot">
            <AboutContactButton
              label={servicesConfig.contactTransition.ctaLabel}
              href={servicesConfig.contact.route}
              transitionTitle="Contact"
              disableMotion={effectiveReduced}
              disableTransition={disableTransition}
            />
          </div>
        </div>

        <nav aria-label="Related portfolio sections" className="pi-related-nav">
          <p className="pi-eyebrow pi-eyebrow--dark mb-5">Continue exploring</p>
          <ul role="list" className="pi-related-grid">
            {servicesConfig.contactTransition.relatedLinks.map((route) => (
              <li key={route.href} className="pi-related-item">
                <TransitionLink
                  href={route.href}
                  transitionTitle={route.transitionTitle}
                  disableTransition={disableTransition}
                  className="pi-related-link group/rel"
                >
                  <span className="pi-related-link-head">
                    <span className="pi-related-link-label ds-link-underline">{route.label}</span>
                    <ArrowUpRight
                      className="pi-related-link-arrow h-4 w-4 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="pi-related-link-desc">{route.description}</span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
