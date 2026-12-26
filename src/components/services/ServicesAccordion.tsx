"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { FloatingPreview } from "@/components/interactions/FloatingPreview";
import { Magnetic } from "@/components/interactions/Magnetic";
import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { TechnologyIcon } from "@/components/skills/TechnologyIcon";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { DELIVERABLE_TIER_LABELS, servicesConfig, servicesMotionConfig } from "@/config/services";
import {
  ensureGsapRegistered,
  gsap,
  refreshScrollTrigger,
  ScrollTrigger,
  scrollToAnchor,
} from "@/lib/animations";
import { scrollChoreographyConfig } from "@/lib/motion/scroll-config";
import { resolveDeepLinkedServiceId } from "@/lib/services/selectors";
import type { FloatingPreviewItem } from "@/types/interactions";
import type { PublishedService } from "@/types/service";
import { ServiceVisualShowcase } from "./ServiceVisualShowcase";

export interface ServicesAccordionProps {
  services: readonly PublishedService[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  defaultExpandedFirst?: boolean;
  readHashDeepLink?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
}

const emptySubscribe = () => () => {};

function ServiceAccordionRow({
  service,
  itemHeadingAs,
  isExpanded,
  isEnhanced,
  useRegionRole,
  disableMotion,
  disableTransition,
  onToggle,
  onHoverEnter,
  onHoverLeave,
}: {
  service: PublishedService;
  itemHeadingAs: "h3" | "h4";
  isExpanded: boolean;
  isEnhanced: boolean;
  useRegionRole: boolean;
  disableMotion: boolean;
  disableTransition: boolean;
  onToggle: (serviceId: string) => void;
  onHoverEnter: (serviceId: string) => void;
  onHoverLeave: (serviceId: string) => void;
}) {
  const ItemHeading = itemHeadingAs;
  const reactId = useId();
  const buttonId = `srv-trigger-${service.slug}-${reactId}`;
  const panelId = `srv-panel-${service.slug}-${reactId}`;

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  const { isReducedMotion, motionProfile, capabilities } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  // Restore focus to the trigger button before setting `inert` if collapsing while focus is inside
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const shouldBeInert = isEnhanced && !isExpanded;
    if (shouldBeInert && panel.contains(document.activeElement)) {
      buttonRef.current?.focus({ preventScroll: true });
    }
    panel.inert = shouldBeInert;
  }, [isEnhanced, isExpanded]);

  // Smooth GSAP height expansion & collapse with rapid-click interruption safety
  useEffect(() => {
    if (!isEnhanced) return;
    const panel = panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      gsap.set(panel, {
        height: isExpanded ? "auto" : 0,
        opacity: isExpanded ? 1 : 0,
        visibility: isExpanded ? "visible" : "hidden",
        overflow: isExpanded ? "visible" : "hidden",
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
        overflow: isExpanded ? "visible" : "hidden",
      });
      gsap.set(inner, { y: 0, opacity: isExpanded ? 1 : 0 });
      refreshScrollTrigger();
      window.dispatchEvent(new Event("portfolio:layout-settled"));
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
          duration: servicesMotionConfig.accordionExpandDuration,
          ease: "power3.inOut",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(panel, { height: "auto", overflow: "visible", visibility: "visible" });
            refreshScrollTrigger();
            window.dispatchEvent(new Event("portfolio:layout-settled"));
          },
        }
      );

      gsap.fromTo(
        inner,
        { opacity: 0, y: servicesMotionConfig.accordionContentDisplacement },
        {
          opacity: 1,
          y: 0,
          duration: servicesMotionConfig.accordionExpandDuration * 0.85,
          delay: 0.06,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform",
        }
      );
    } else {
      gsap.to(inner, {
        opacity: 0,
        y: -8,
        duration: servicesMotionConfig.accordionCollapseDuration * 0.55,
        ease: "power2.in",
        overwrite: "auto",
      });

      gsap.to(panel, {
        height: 0,
        opacity: 0,
        overflow: "hidden",
        duration: servicesMotionConfig.accordionCollapseDuration,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(panel, { visibility: "hidden" });
          refreshScrollTrigger();
          window.dispatchEvent(new Event("portfolio:layout-settled"));
        },
      });
    }

    return () => {
      gsap.killTweensOf([panel, inner]);
    };
  }, [isExpanded, isEnhanced, effectiveReduced]);

  return (
    <article
      id={service.anchorId}
      data-service-row={service.slug}
      data-expanded={isExpanded ? "true" : "false"}
      className="srv-row"
      onMouseEnter={() => {
        if (capabilities.hasFinePointer && !capabilities.isTouchDevice) {
          onHoverEnter(service.id);
        }
      }}
      onMouseLeave={() => onHoverLeave(service.id)}
    >
      {/* W3C WAI-ARIA Accordion APG: heading wraps ONLY the native trigger button */}
      <ItemHeading className="srv-row-heading">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          data-service-trigger={service.slug}
          onClick={() => onToggle(service.id)}
          className="srv-row-trigger"
        >
          <span className="srv-row-num" aria-hidden="true">
            {service.formattedNumber}
          </span>
          <span className="srv-row-title-wrap">
            <span className="srv-row-title">{service.title}</span>
            <span className="srv-row-cat">{service.categoryLabel}</span>
          </span>
          <span
            className="srv-expansion-indicator"
            data-expanded={isExpanded ? "true" : "false"}
            aria-hidden="true"
          >
            <span className="srv-ind-bar srv-ind-bar--h" />
            <span className="srv-ind-bar srv-ind-bar--v" />
          </span>
        </button>
      </ItemHeading>

      <div
        ref={panelRef}
        id={panelId}
        role={useRegionRole ? "region" : undefined}
        aria-labelledby={useRegionRole ? buttonId : undefined}
        data-service-panel={service.slug}
        className="srv-panel"
      >
        <div ref={innerRef} className="srv-panel-inner">
          <div className="srv-panel-grid">
            {/* Left Column: Description, Deliverables, Use Cases, Capabilities, Stack & CTA */}
            <div className="srv-panel-left">
              <p className="srv-panel-summary">{service.summary}</p>
              <p className="srv-panel-desc">{service.description}</p>

              {service.approachSummary ? (
                <div className="srv-panel-block">
                  <p className="srv-block-label">Engineering approach</p>
                  <p className="srv-block-copy">{service.approachSummary}</p>
                </div>
              ) : null}

              {service.deliverables.length > 0 ? (
                <div className="srv-panel-block">
                  <p className="srv-block-label">What this can include</p>
                  <ul role="list" className="srv-deliverables-grid">
                    {service.deliverables.map((item) => (
                      <li key={item.id} className="srv-deliverable-item">
                        <div className="srv-deliverable-head">
                          <span className="srv-deliverable-title">{item.title}</span>
                          <span className="srv-deliverable-tier">
                            {DELIVERABLE_TIER_LABELS[item.tier]}
                          </span>
                        </div>
                        <p className="srv-deliverable-desc">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {service.useCases.length > 0 ? (
                <div className="srv-panel-block">
                  <p className="srv-block-label">Example scenarios</p>
                  <ul role="list" className="srv-usecases-list">
                    {service.useCases.map((uc) => (
                      <li key={uc.id} className="srv-usecase-item">
                        <strong className="srv-usecase-title">{uc.title}:</strong>{" "}
                        <span>{uc.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {service.capabilities.length > 0 ? (
                <div className="srv-panel-block">
                  <p className="srv-block-label">Supporting capabilities</p>
                  <ul role="list" className="srv-cap-list">
                    {service.capabilities.map((cap) => (
                      <li key={cap.id} className="srv-cap-chip">
                        {cap.title}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {service.technologies.length > 0 ? (
                <div className="srv-panel-block">
                  <div className="srv-block-head-row">
                    <p className="srv-block-label">Relevant technologies</p>
                    <TransitionLink
                      href="/skills"
                      transitionTitle="Skills"
                      disableTransition={disableTransition}
                      className="srv-inline-skills-link"
                    >
                      <span>Explore technical stack</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </TransitionLink>
                  </div>
                  <ul role="list" className="srv-tech-list">
                    {service.technologies.map((tech) => (
                      <li key={tech.id} className="srv-tech-chip">
                        <TechnologyIcon
                          icon={tech.icon}
                          brandColor={tech.brandColor}
                          size="sm"
                          colorMode="brand"
                          surface="light"
                        />
                        <span>{tech.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {service.idealCollaborators.length > 0 ? (
                <p className="srv-collab-note">
                  <span className="srv-collab-label">Well suited for: </span>
                  {service.idealCollaborators.join(" · ")}
                </p>
              ) : null}

              {service.engagementNotes ? (
                <p className="srv-engagement-note">{service.engagementNotes}</p>
              ) : null}

              <div className="srv-panel-cta-wrap">
                {effectiveReduced ? (
                  <TransitionLink
                    href={service.contactHref}
                    transitionTitle="Contact"
                    disableTransition={disableTransition}
                    className="srv-magnetic-cta"
                  >
                    <span>{service.ctaLabel}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </TransitionLink>
                ) : (
                  <Magnetic
                    preset="subtle"
                    strength={0.2}
                    innerStrength={0.1}
                    maxOffsetPx={servicesMotionConfig.magneticDisplacement}
                  >
                    <TransitionLink
                      href={service.contactHref}
                      transitionTitle="Contact"
                      disableTransition={disableTransition}
                      className="srv-magnetic-cta"
                    >
                      <span>{service.ctaLabel}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </TransitionLink>
                  </Magnetic>
                )}
              </div>
            </div>

            {/* Right Column: Art-Directed Service Media & Related Published Projects */}
            <div className="srv-panel-right">
              <ServiceVisualShowcase service={service} surface="light" />

              {service.relatedProjects.length > 0 ? (
                <div className="srv-panel-projects">
                  <p className="srv-block-label">Related work</p>
                  <ul role="list" className="srv-project-links">
                    {service.relatedProjects.map((proj) => (
                      <li key={proj.id}>
                        <TransitionLink
                          href={proj.href}
                          transitionTitle={proj.title}
                          disableTransition={disableTransition}
                          className="srv-project-link"
                        >
                          <span>
                            <span className="srv-project-link-title">{proj.title}</span>
                            <span className="srv-project-link-cat">{proj.category}</span>
                          </span>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        </TransitionLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Interactive WAI-ARIA Numbered Services Accordion with Floating Previews
 * (Prompt 28 Sections 21–32 & 78–85).
 */
export function ServicesAccordion({
  services,
  sectionId = "services-index",
  headingAs = "h2",
  defaultExpandedFirst = true,
  readHashDeepLink = true,
  disableMotion = false,
  disableTransition = false,
}: ServicesAccordionProps) {
  const isEnhanced = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(() =>
    defaultExpandedFirst && services.length > 0 ? services[0]!.id : null
  );
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { isOpen: isMenuOpen } = useNavigationContext();
  const { isTransitioning } = usePageTransition();
  const { resetCursor } = useCursorContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  // Passive desktop scroll-linked row focus highlighting (Phase 8.3 Section 14).
  // Strictly visual (`data-scroll-focus`): NEVER auto-expands or collapses user panels.
  useEffect(() => {
    const section = sectionRef.current;
    if (
      !section ||
      effectiveReduced ||
      !scrollChoreographyConfig.enabled ||
      !scrollChoreographyConfig.servicesScrollHighlightEnabled ||
      services.length === 0
    ) {
      return;
    }

    ensureGsapRegistered();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const rows = Array.from(section.querySelectorAll<HTMLElement>("[data-service-row]"));
      const triggers = rows.map((row) =>
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 38%",
          onToggle: (self) => {
            row.dataset.scrollFocus = self.isActive ? "true" : "false";
          },
        })
      );

      return () => {
        for (const t of triggers) t.kill();
        for (const row of rows) delete row.dataset.scrollFocus;
      };
    });

    return () => {
      mm.revert();
    };
  }, [effectiveReduced, services.length]);

  // Deep-link `#service-<slug>` support on mount and hashchange
  useEffect(() => {
    if (!readHashDeepLink || typeof window === "undefined") return;

    const applyHash = () => {
      const targetId = resolveDeepLinkedServiceId(services, window.location.hash);
      if (targetId) {
        setExpandedServiceId(targetId);
        setHoveredServiceId(null);
      }
    };

    const rafId = window.requestAnimationFrame(applyHash);
    window.addEventListener("hashchange", applyHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", applyHash);
    };
  }, [services, readHashDeepLink]);

  // Clear floating preview cleanly on menu open, route transition, or window blur
  useEffect(() => {
    if (isMenuOpen || isTransitioning) {
      const rafId = window.requestAnimationFrame(() => setHoveredServiceId(null));
      return () => window.cancelAnimationFrame(rafId);
    }
    return undefined;
  }, [isMenuOpen, isTransitioning]);

  useEffect(() => {
    const onBlur = () => setHoveredServiceId(null);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("blur", onBlur);
      resetCursor();
    };
  }, [resetCursor]);

  const handleToggle = useCallback((serviceId: string) => {
    setHoveredServiceId(null);
    setExpandedServiceId((prev) => (prev === serviceId ? null : serviceId));
  }, []);

  const handleQuickJump = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, service: PublishedService) => {
      event.preventDefault();
      setExpandedServiceId(service.id);
      setHoveredServiceId(null);
      scrollToAnchor(`#${service.anchorId}`, {
        updateHash: readHashDeepLink,
        headerOffset: 92,
        immediate: effectiveReduced,
      });
    },
    [effectiveReduced, readHashDeepLink]
  );

  // Floating preview items ONLY for services with approved visual preview imagery
  const previewItems = useMemo<readonly FloatingPreviewItem[]>(() => {
    if (!servicesConfig.floatingPreview.enabled || effectiveReduced) return [];
    return services
      .map((s): FloatingPreviewItem | null => {
        const asset = s.previewMedia ?? s.media;
        if (!asset?.src) return null;
        return {
          id: s.id,
          title: s.title,
          category: s.categoryLabel,
          imageSrc: asset.src,
          alt: asset.alt,
          accentBg: asset.background ?? "#1C1D20",
        };
      })
      .filter((item): item is FloatingPreviewItem => item !== null);
  }, [services, effectiveReduced]);

  // Show floating preview ONLY when hovering a collapsed row with approved preview media
  const activePreviewId =
    hoveredServiceId &&
    hoveredServiceId !== expandedServiceId &&
    !isMenuOpen &&
    !isTransitioning &&
    previewItems.some((item) => item.id === hoveredServiceId)
      ? hoveredServiceId
      : null;

  if (services.length === 0) return null;

  const SectionHeading = headingAs;
  const itemHeadingAs = headingAs === "h2" ? "h3" : "h4";
  const headingId = `${sectionId}-heading`;
  // W3C WAI-ARIA APG rule: apply `role="region"` ONLY for small accordions (<= 6 panels)
  const useRegionRole = services.length <= 6;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      data-surface="light"
      data-services-accordion=""
      aria-labelledby={headingId}
      className="srv-accordion-section"
      onMouseLeave={() => setHoveredServiceId(null)}
    >
      <div className="about-container">
        <div className="srv-accordion-header">
          <div>
            <p className="srv-eyebrow">Approved Disciplines</p>
            <SectionHeading id={headingId} className="srv-section-heading">
              How I can help.
            </SectionHeading>
          </div>

          {/* Numbered Quick-Jump Service Index (for 2+ published services) */}
          {services.length >= 2 ? (
            <nav aria-label="Service directory" className="srv-quick-index">
              <ol role="list" className="srv-quick-index-list">
                {services.map((service) => (
                  <li key={service.id}>
                    <a
                      href={`#${service.anchorId}`}
                      onClick={(e) => handleQuickJump(e, service)}
                      aria-current={expandedServiceId === service.id ? "true" : undefined}
                      className="srv-quick-index-link"
                    >
                      <span className="srv-quick-index-num" aria-hidden="true">
                        {service.formattedNumber}
                      </span>
                      <span>{service.shortTitle}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
        </div>

        <div className="srv-accordion-list">
          {services.map((service) => (
            <ServiceAccordionRow
              key={service.id}
              service={service}
              itemHeadingAs={itemHeadingAs}
              isExpanded={expandedServiceId === service.id}
              isEnhanced={isEnhanced}
              useRegionRole={useRegionRole}
              disableMotion={effectiveReduced}
              disableTransition={disableTransition}
              onToggle={handleToggle}
              onHoverEnter={(id) => setHoveredServiceId(id)}
              onHoverLeave={(id) => setHoveredServiceId((prev) => (prev === id ? null : prev))}
            />
          ))}
        </div>
      </div>

      {previewItems.length > 0 ? (
        <FloatingPreview
          items={previewItems}
          activeId={activePreviewId}
          widthPx={servicesConfig.floatingPreview.width}
        />
      ) : null}
    </section>
  );
}
