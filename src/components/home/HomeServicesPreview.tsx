"use client";

import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { servicesConfig } from "@/config/services";
import type { PublishedService } from "@/types/service";
import { cn } from "@/lib/utils";
import "@/styles/home-previews.css";

export interface HomeServicesPreviewProps {
  services: readonly PublishedService[];
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Editorial Homepage Services Preview (Prompt 28 Sections 65–66).
 *
 * Strictly returns `null` when `0` owner-approved services exist so the homepage
 * never displays unverified commercial offerings. Links each row cleanly to
 * `/services#service-<slug>` and provides one magnetic CTA to `/services`.
 */
export function HomeServicesPreview({
  services,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: HomeServicesPreviewProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (!servicesConfig.homepagePreview.enabled || services.length === 0) {
    return null;
  }

  const displayed = services.slice(0, servicesConfig.homepagePreview.maximumServices);
  const Heading = headingAs;
  const RowHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      id="home-services-preview"
      data-surface="light"
      data-home-services-preview=""
      aria-labelledby="home-services-heading"
      className={cn("srv-home-preview", className)}
    >
      <div className="about-container">
        <div className="srv-home-header">
          <div>
            <p className="srv-eyebrow">{servicesConfig.homepagePreviewCopy.eyebrow}</p>
            <Heading id="home-services-heading" className="srv-section-heading">
              {servicesConfig.homepagePreviewCopy.headline}
            </Heading>
          </div>

          <div className="srv-home-cta-wrap">
            {effectiveReduced ? (
              <TransitionLink
                href="/services"
                transitionTitle="Services"
                disableTransition={disableTransition}
                className="srv-magnetic-cta"
              >
                <span>{servicesConfig.homepagePreviewCopy.ctaLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            ) : (
              <Magnetic preset="subtle" strength={0.2} innerStrength={0.1} maxOffsetPx={12}>
                <TransitionLink
                  href="/services"
                  transitionTitle="Services"
                  disableTransition={disableTransition}
                  className="srv-magnetic-cta"
                >
                  <span>{servicesConfig.homepagePreviewCopy.ctaLabel}</span>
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

        <ol role="list" className="srv-home-list">
          {displayed.map((service) => (
            <li key={service.id} className="srv-home-item">
              <TransitionLink
                href={`/services#${service.anchorId}`}
                transitionTitle="Services"
                disableTransition={disableTransition}
                className="srv-home-row-link"
              >
                <span className="srv-home-num" aria-hidden="true">
                  {service.formattedNumber}
                </span>
                <div className="srv-home-row-body">
                  <RowHeading className="srv-home-row-title">{service.title}</RowHeading>
                  <p className="srv-home-row-summary">{service.summary}</p>
                </div>
                <ArrowUpRight
                  className="srv-home-row-arrow h-5 w-5 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
