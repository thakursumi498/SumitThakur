import type { OverviewCaseStudySection, Project } from "@/types";
import { getDefaultProjectOverview } from "@/lib/projects/caseStudyContent";
import {
  CaseStudyEditorialSection,
  StoryList,
  StoryParagraphs,
  type SectionHeadingLevel,
} from "../storytelling/CaseStudyEditorialSection";

export interface ProjectOverviewProps {
  project: Project;
  section?: OverviewCaseStudySection | null;
  anchor?: string;
  headingAs?: SectionHeadingLevel;
  number?: number;
  className?: string;
}

export function ProjectOverview({
  project,
  section = getDefaultProjectOverview(project),
  anchor = `cs-overview-${project.id}`,
  headingAs = "h2",
  number,
  className,
}: ProjectOverviewProps) {
  if (!section) return null;

  const heading = section.heading?.trim() || section.lead.trim() || "Overview";
  const lead = section.lead !== heading ? section.lead : undefined;
  const paragraphs = section.paragraphs?.length ? section.paragraphs : undefined;

  return (
    <CaseStudyEditorialSection
      section={section}
      anchor={anchor}
      headingAs={headingAs}
      label="Overview"
      heading={heading}
      number={number}
      className={className}
      compact={!paragraphs && !section.highlights?.length && !lead}
    >
      {lead || paragraphs || section.highlights?.length ? (
        <>
          {lead ? <p className="cs-lead-statement">{lead}</p> : null}
          <StoryParagraphs paragraphs={paragraphs} />
          <StoryList items={section.highlights} />
        </>
      ) : null}
    </CaseStudyEditorialSection>
  );
}
