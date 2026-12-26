"use client";

import type { PublishedCollaborationSectionData } from "@/types/collaboration";
import type { ContactPortraitData } from "@/types/contact";
import type { PublishedFAQSectionData } from "@/types/faq";
import type { PublishedProcessPageData } from "@/types/process";
import type { PublishedServicesPageData } from "@/types/service";
import { cn } from "@/lib/utils";
import { CollaborationSection } from "./collaboration/CollaborationSection";
import { ServiceFAQSection } from "./faq/ServiceFAQSection";
import { ProcessSection } from "./process";
import { ServicesAccordion } from "./ServicesAccordion";
import { ServicesHero } from "./ServicesHero";
import {
  FeaturedServiceSpotlight,
  ServicesContactTransition,
  ServicesIntroduction,
  ServicesRelatedWork,
  ServicesUnpublishedOverview,
} from "./ServicesSections";

export interface ServicesPageProps {
  data: PublishedServicesPageData;
  processData?: PublishedProcessPageData;
  collaborationData?: PublishedCollaborationSectionData;
  faqData?: PublishedFAQSectionData;
  contactPortrait?: ContactPortraitData | null;
  headingAs?: "h1" | "h2";
  defaultExpandedFirst?: boolean;
  readHashDeepLink?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Complete Editorial Services Page Experience (Prompt 28).
 *
 * - When owner-approved services exist (`totalPublishedCount > 0`):
 *   Hero -> Introduction -> Numbered WAI-ARIA Accordion (+ Floating Previews) ->
 *   Dark Featured Service Spotlight (when approved) -> Related Work -> Dark Contact Transition.
 * - When `totalPublishedCount === 0`:
 *   Hero -> Honest `ServicesUnpublishedOverview` -> Published Related Work -> Dark Contact Transition.
 */
export function ServicesPage({
  data,
  processData,
  collaborationData,
  faqData,
  contactPortrait,
  headingAs = "h1",
  defaultExpandedFirst = true,
  readHashDeepLink = true,
  disableMotion = false,
  disableTransition = false,
  className,
}: ServicesPageProps) {
  const hasPublishedServices = data.totalPublishedCount > 0;
  const subHeadingAs = headingAs === "h1" ? "h2" : "h3";

  return (
    <article data-surface="light" data-services-page="" className={cn("srv-page", className)}>
      <ServicesHero
        serviceCount={data.totalPublishedCount}
        headingAs={headingAs}
        targetAnchorId="services-index"
        disableMotion={disableMotion}
      />

      {hasPublishedServices ? (
        <>
          <ServicesIntroduction headingAs={subHeadingAs} disableMotion={disableMotion} />

          <ServicesAccordion
            services={data.services}
            sectionId="services-index"
            headingAs={subHeadingAs}
            defaultExpandedFirst={defaultExpandedFirst}
            readHashDeepLink={readHashDeepLink}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
          />

          <FeaturedServiceSpotlight
            service={data.featuredService}
            headingAs={subHeadingAs}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
          />
        </>
      ) : (
        <ServicesUnpublishedOverview
          sectionId="services-index"
          headingAs={subHeadingAs}
          disableTransition={disableTransition}
        />
      )}

      <ServicesRelatedWork
        projects={data.relatedWorkProjects}
        headingAs={subHeadingAs}
        disableMotion={disableMotion}
        disableTransition={disableTransition}
      />

      {processData?.hasPublishedContent ? (
        <ProcessSection
          data={processData}
          sectionId="process"
          headingAs={subHeadingAs}
          disableMotion={disableMotion}
          disableTransition={disableTransition}
        />
      ) : null}

      {collaborationData?.hasPublishedContent ? (
        <CollaborationSection
          data={collaborationData}
          sectionId="collaboration"
          headingAs={subHeadingAs}
          disableMotion={disableMotion}
          disableTransition={disableTransition}
        />
      ) : null}

      {faqData && faqData.totalPublishedCount > 0 ? (
        <ServiceFAQSection
          data={faqData}
          sectionId="faq"
          headingAs={subHeadingAs}
          readHashDeepLink={readHashDeepLink}
          disableMotion={disableMotion}
          disableTransition={disableTransition}
        />
      ) : null}

      <ServicesContactTransition
        precedingSurface="light"
        portrait={contactPortrait}
        headingAs={subHeadingAs}
        disableMotion={disableMotion}
        disableTransition={disableTransition}
      />
    </article>
  );
}
