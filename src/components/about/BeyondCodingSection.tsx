"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Marquee, TextReveal } from "@/components/animations";
import { FloatingPreview } from "@/components/interactions/FloatingPreview";
import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { personalIdentityConfig, personalMotionConfig } from "@/config/personal";
import type { FloatingPreviewItem } from "@/types/interactions";
import type { PublishedPersonalInterest } from "@/types/personal";
import { cn } from "@/lib/utils";

export interface BeyondCodingSectionProps {
  header: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly supportingCopy: string;
  } | null;
  interests: readonly PublishedPersonalInterest[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  floatingPreviewEnabled?: boolean;
  marqueeEnabled?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Optional restrained interests marquee reusing the single global `Marquee` engine
 * (Prompt 25 Section 36). Pauses offscreen & on hidden tabs, exposes WCAG pause button,
 * and collapses to a static wrapped list under `prefers-reduced-motion: reduce`.
 */
export function PersonalInterestsMarquee({
  interests,
  disableMotion = false,
  className,
}: {
  interests: readonly PublishedPersonalInterest[];
  disableMotion?: boolean;
  className?: string;
}) {
  if (interests.length < 2) return null;

  return (
    <div className={cn("pi-interests-marquee", className)} data-interests-marquee="">
      <Marquee
        speed={personalMotionConfig.interestMarqueeSpeed}
        scrollDirectionAware={false}
        velocitySensitivity={0}
        pauseOnHover
        paused={disableMotion}
        showControl={!disableMotion}
      >
        <div className="pi-interests-marquee-unit">
          {interests.map((interest) => (
            <span key={interest.id} className="pi-interests-marquee-item">
              <span>{interest.title}</span>
              <span aria-hidden="true" className="pi-interests-marquee-sep">
                —
              </span>
            </span>
          ))}
        </div>
      </Marquee>
    </div>
  );
}

/**
 * Beyond Coding & Personal Interests editorial section (Prompt 25 Sections 28–36).
 *
 * - Strictly returns `null` when zero approved personal interests and header exist.
 * - Non-interactive interest rows never display fake arrows or pretend detail routes.
 * - Reuses existing `FloatingPreview` on fine-pointer desktops when approved photos exist,
 *   while showing static inline thumbnails on mobile/touch/reduced motion so no content
 *   is ever hover-only.
 */
export function BeyondCodingSection({
  header,
  interests,
  sectionId = "beyond-coding",
  headingAs = "h2",
  floatingPreviewEnabled = personalIdentityConfig.interests.floatingPreviewEnabled,
  marqueeEnabled = personalIdentityConfig.interests.marqueeEnabled,
  disableMotion = false,
  disableTransition = false,
  className,
}: BeyondCodingSectionProps) {
  const [hoveredState, setHoveredState] = useState<{ id: string; pathname: string } | null>(null);
  const pathname = usePathname();
  const { isOpen: isNavOpen } = useNavigationContext();
  const { capabilities, isReducedMotion, motionProfile } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const canUseFloatingPreview =
    floatingPreviewEnabled &&
    !effectiveReduced &&
    capabilities.hasFinePointer &&
    capabilities.canHover;

  const previewItems = useMemo<readonly FloatingPreviewItem[]>(
    () =>
      interests
        .filter((item) => Boolean(item.photo))
        .map((item) => ({
          id: item.id,
          title: item.title,
          category: item.categoryLabel,
          imageSrc: item.photo?.src ?? null,
          alt: item.photo?.alt ?? item.title,
        })),
    [interests]
  );

  const previewIdSet = useMemo(() => new Set(previewItems.map((i) => i.id)), [previewItems]);

  useEffect(() => {
    if (!canUseFloatingPreview) return;
    const clear = () => setHoveredState(null);
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, [canUseFloatingPreview]);

  if (!header && interests.length === 0) {
    return null;
  }

  const headingId = `${sectionId}-heading`;
  const itemHeadingAs = headingAs === "h2" ? "h3" : "h4";
  const ItemHeading = itemHeadingAs;
  const activePreviewId =
    canUseFloatingPreview && !isNavOpen && hoveredState?.pathname === pathname
      ? hoveredState.id
      : null;

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-about-surface-band="light"
      data-beyond-coding-section=""
      aria-labelledby={header ? headingId : undefined}
      aria-label={!header ? "Beyond coding and personal interests" : undefined}
      className={cn("pi-beyond-section", className)}
    >
      <div className="about-container">
        {header ? (
          <div className="pi-beyond-header">
            <div className="pi-beyond-header-left">
              <p className="pi-eyebrow">{header.eyebrow}</p>
              <div id={headingId}>
                <TextReveal
                  as={headingAs}
                  className="pi-section-heading"
                  duration={personalMotionConfig.interestRevealDuration}
                  stagger={0.08}
                  start="top 84%"
                  disabled={disableMotion}
                >
                  {header.headline}
                </TextReveal>
              </div>
            </div>
            {header.supportingCopy ? (
              <p className="pi-beyond-intro">{header.supportingCopy}</p>
            ) : null}
          </div>
        ) : null}

        {interests.length > 0 ? (
          <div
            className="pi-interests-wrap"
            onPointerLeave={() => {
              if (hoveredState !== null) setHoveredState(null);
            }}
          >
            <ol role="list" className="pi-interests-list">
              {interests.map((interest) => {
                const hasPhoto = Boolean(interest.photo);
                const supportsPreview = canUseFloatingPreview && previewIdSet.has(interest.id);

                return (
                  <li
                    key={interest.id}
                    className="pi-interest-row"
                    data-interest-row={interest.slug}
                    data-has-preview={supportsPreview ? "true" : "false"}
                    onPointerEnter={() => {
                      if (supportsPreview) setHoveredState({ id: interest.id, pathname });
                      else if (hoveredState !== null) setHoveredState(null);
                    }}
                  >
                    <article className="pi-interest-article">
                      <span className="pi-interest-num" aria-hidden="true">
                        {interest.formattedNumber}
                      </span>

                      <div className="pi-interest-body">
                        <div className="pi-interest-title-line">
                          <ItemHeading className="pi-interest-title">{interest.title}</ItemHeading>
                          <span className="pi-interest-category">{interest.categoryLabel}</span>
                        </div>

                        {interest.shortDescription ? (
                          <p className="pi-interest-short">{interest.shortDescription}</p>
                        ) : null}
                        {interest.description ? (
                          <p className="pi-interest-desc">{interest.description}</p>
                        ) : null}

                        {interest.externalLink || interest.relatedProjects.length > 0 ? (
                          <div className="pi-interest-links">
                            {interest.externalLink ? (
                              <a
                                href={interest.externalLink.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ds-link-underline pi-value-ref-link"
                              >
                                <span>{interest.externalLink.label}</span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 shrink-0"
                                  strokeWidth={ICON_STROKE_WIDTH}
                                  aria-hidden="true"
                                />
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            ) : null}

                            {interest.relatedProjects.map((project) => (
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
                      </div>

                      {/* Static inline media on touch/mobile/reduced motion (or when floating preview is disabled) */}
                      {hasPhoto && interest.photo ? (
                        <figure
                          className={cn(
                            "pi-interest-inline-media",
                            supportsPreview ? "lg:hidden" : undefined
                          )}
                        >
                          <div className="pi-interest-thumb">
                            <Image
                              src={interest.photo.src}
                              alt={interest.photo.alt}
                              width={interest.photo.width}
                              height={interest.photo.height}
                              sizes="(max-width: 1024px) 100vw, 260px"
                              unoptimized={interest.photo.src.startsWith("data:")}
                              className="pi-interest-thumb-img"
                              style={{ objectPosition: interest.photo.objectPosition }}
                            />
                          </div>
                        </figure>
                      ) : null}
                    </article>
                  </li>
                );
              })}
            </ol>

            {canUseFloatingPreview && previewItems.length > 0 ? (
              <FloatingPreview items={previewItems} activeId={activePreviewId} widthPx={340} />
            ) : null}
          </div>
        ) : null}

        {marqueeEnabled && interests.length >= 2 ? (
          <PersonalInterestsMarquee
            interests={interests}
            disableMotion={effectiveReduced}
            className="mt-16"
          />
        ) : null}
      </div>
    </section>
  );
}
