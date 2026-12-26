import { Fragment } from "react";
import {
  getDefaultProjectOverview,
  getRenderableCaseStudySections,
} from "@/lib/projects/caseStudyContent";
import type { CaseStudySection, Project } from "@/types";
import { CaseStudyContents } from "../storytelling/CaseStudyContents";
import type {
  SectionHeadingLevel,
  SectionPresentation,
} from "../storytelling/CaseStudyEditorialSection";
import { ProjectArchitecture } from "../storytelling/ProjectArchitecture";
import {
  ProjectDevelopmentProcess,
  ProjectWorkflow,
} from "../storytelling/ProjectDevelopmentProcess";
import { ProjectFeatureShowcase } from "../storytelling/ProjectFeatureShowcase";
import {
  EngineeringChallenges,
  ProjectChallenge,
  ProjectCodeExample,
  ProjectContribution,
  ProjectFutureImprovements,
  ProjectLessons,
  ProjectQuote,
  ProjectRichText,
  ProjectSolution,
  TechnicalDecision,
  TechnicalDeepDive,
} from "../storytelling/ProjectNarrative";
import { ProjectResults } from "../storytelling/ProjectResults";
import {
  ProjectTechnologyStack,
  TechnologyRationale,
} from "../storytelling/ProjectTechnologyStack";
import { ProjectMediaSection } from "./ProjectMedia";
import { ProjectOverview } from "./ProjectOverview";

const SECTION_LABELS = {
  overview: "Overview",
  "rich-text": "Project notes",
  challenge: "The challenge",
  solution: "The solution",
  contribution: "Contribution",
  features: "Product features",
  "feature-explorer": "Feature explorer",
  "technology-stack": "Technology stack",
  "technology-rationale": "Technology rationale",
  architecture: "System architecture",
  workflow: "Product workflow",
  "development-process": "Development process",
  "engineering-challenges": "Engineering challenges",
  "technical-decision": "Technical decision",
  "technical-deep-dive": "Technical details",
  "code-example": "Code example",
  "single-image": "Project image",
  "image-grid": "Project images",
  gallery: "Gallery",
  laptop: "Laptop showcase",
  browser: "Browser showcase",
  phone: "Mobile showcase",
  tablet: "Tablet showcase",
  "multi-device": "Device showcase",
  "full-width-media": "Project media",
  "feature-media": "Feature media",
  "asymmetric-media": "Project images",
  video: "Product video",
  process: "Development process",
  results: "Results",
  quote: "Project reflection",
  "lessons-learned": "Lessons learned",
  "future-improvements": "Future improvements",
} as const satisfies Record<CaseStudySection["type"], string>;

export interface ProjectSectionRendererProps {
  project: Project;
  sections?: readonly CaseStudySection[];
  headingAs?: SectionHeadingLevel;
  anchorPrefix?: string;
  showContents?: boolean;
  allowFixtureMetrics?: boolean;
}

function renderSection(
  section: CaseStudySection,
  presentation: Omit<SectionPresentation, "section">,
  project: Project,
  anchorPrefix: string,
  allowFixtureMetrics: boolean
) {
  switch (section.type) {
    case "overview":
      return <ProjectOverview project={project} section={section} {...presentation} />;
    case "rich-text":
      return <ProjectRichText section={section} {...presentation} />;
    case "challenge":
      return <ProjectChallenge section={section} {...presentation} />;
    case "solution":
      return <ProjectSolution project={project} section={section} {...presentation} />;
    case "contribution":
      return <ProjectContribution section={section} {...presentation} />;
    case "features":
    case "feature-explorer":
      return <ProjectFeatureShowcase project={project} section={section} {...presentation} />;
    case "technology-stack":
      return <ProjectTechnologyStack project={project} section={section} {...presentation} />;
    case "technology-rationale":
      return <TechnologyRationale project={project} section={section} {...presentation} />;
    case "architecture":
      return <ProjectArchitecture project={project} section={section} {...presentation} />;
    case "workflow":
      return (
        <ProjectWorkflow
          project={project}
          anchorPrefix={anchorPrefix}
          section={section}
          {...presentation}
        />
      );
    case "development-process":
    case "process":
      return <ProjectDevelopmentProcess project={project} section={section} {...presentation} />;
    case "engineering-challenges":
      return <EngineeringChallenges section={section} {...presentation} />;
    case "technical-decision":
      return <TechnicalDecision section={section} {...presentation} />;
    case "technical-deep-dive":
      return <TechnicalDeepDive section={section} {...presentation} />;
    case "code-example":
      return <ProjectCodeExample section={section} {...presentation} />;
    case "single-image":
    case "image-grid":
    case "gallery":
    case "laptop":
    case "browser":
    case "phone":
    case "tablet":
    case "multi-device":
    case "full-width-media":
    case "feature-media":
    case "asymmetric-media":
    case "video":
      return <ProjectMediaSection section={section} {...presentation} />;
    case "results":
      return (
        <ProjectResults
          section={section}
          allowFixtureMetrics={allowFixtureMetrics}
          {...presentation}
        />
      );
    case "quote":
      return <ProjectQuote section={section} {...presentation} />;
    case "lessons-learned":
      return <ProjectLessons section={section} {...presentation} />;
    case "future-improvements":
      return <ProjectFutureImprovements section={section} {...presentation} />;
    default: {
      const unsupported: never = section;
      throw new Error(
        `Unsupported case study section: ${String((unsupported as { type?: string }).type)}`
      );
    }
  }
}

export function ProjectSectionRenderer({
  project,
  headingAs = "h2",
  anchorPrefix = "cs-sec-",
  showContents,
  allowFixtureMetrics = false,
  sections = getRenderableCaseStudySections(project, allowFixtureMetrics),
}: ProjectSectionRendererProps) {
  const defaultOverview = sections.some(({ type }) => type === "overview")
    ? null
    : getDefaultProjectOverview(project);
  const entries = sections.map((section) => ({
    section,
    anchor: `${anchorPrefix}${section.id}`,
    label: section.eyebrow?.trim() || section.heading?.trim() || SECTION_LABELS[section.type],
  }));

  if (defaultOverview) {
    const anchor =
      anchorPrefix === "cs-sec-" ? `cs-overview-${project.id}` : `${anchorPrefix}overview-summary`;
    entries.unshift({ section: defaultOverview, anchor, label: "Overview" });
  }

  if (!entries.length) return null;
  const withContents = showContents ?? entries.length >= 5;

  return (
    <div data-cs-sections="">
      {withContents ? (
        <CaseStudyContents entries={entries.map(({ anchor, label }) => ({ anchor, label }))} />
      ) : null}
      {entries.map(({ section, anchor }, index) => (
        // The content and the contents list use the same visible section order.
        <Fragment key={anchor}>
          {renderSection(
            section,
            {
              headingAs,
              anchor,
              number: withContents ? index + 1 : undefined,
              label: SECTION_LABELS[section.type],
            },
            project,
            anchorPrefix,
            allowFixtureMetrics
          )}
        </Fragment>
      ))}
    </div>
  );
}
