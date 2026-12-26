"use client";

import type { PublishedProcessPageData } from "@/types/process";
import { ProcessExperience } from "./ProcessExperience";
import { ProcessIntroduction } from "./ProcessIntroduction";
import {
  CollaborationPrinciples,
  EngineeringMethodology,
  ProcessProjectEvidence,
} from "./ProcessMethodologySections";

export interface ProcessSectionProps {
  data: PublishedProcessPageData;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
}

/**
 * Complete How I Work & Service Delivery Methodology Section (Prompt 29).
 *
 * Strictly returns `null` when zero methodology stages or principles are owner-approved
 * so public `/services` never renders empty shells or fabricated practices.
 */
export function ProcessSection({
  data,
  sectionId = "process",
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
}: ProcessSectionProps) {
  if (!data.hasPublishedContent) return null;

  const chapterHeadingAs = headingAs === "h2" ? "h3" : "h4";

  return (
    <div data-process-section-root="">
      <ProcessIntroduction
        sectionId={sectionId}
        targetAnchorId={`${sectionId}-workflow`}
        headingAs={headingAs}
        disableMotion={disableMotion}
      />

      {data.stages.length > 0 ? (
        <ProcessExperience
          stages={data.stages}
          variations={data.variations}
          sectionId={`${sectionId}-workflow`}
          chapterHeadingAs={chapterHeadingAs}
          precedingSurface="light"
          disableMotion={disableMotion}
          disableTransition={disableTransition}
        />
      ) : null}

      <EngineeringMethodology
        principles={data.engineeringPrinciples}
        headingAs={headingAs}
        disableMotion={disableMotion}
        disableTransition={disableTransition}
      />

      <CollaborationPrinciples
        principles={data.collaborationPrinciples}
        headingAs={headingAs}
        disableMotion={disableMotion}
      />

      <ProcessProjectEvidence
        evidence={data.projectEvidence}
        headingAs={headingAs}
        disableTransition={disableTransition}
      />
    </div>
  );
}
