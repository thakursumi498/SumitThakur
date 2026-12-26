import type { ReactNode } from "react";
import { getProjectTechnologies, getStoryImage } from "@/lib/projects/caseStudyContent";
import type {
  DevelopmentProcessCaseStudySection,
  ProcessCaseStudySection,
  Project,
  WorkflowCaseStudySection,
} from "@/types";
import { ProjectMediaFrame } from "../media/ProjectMediaFrame";
import {
  CaseStudyEditorialSection,
  CaseStudySubheading,
  type SectionHeadingLevel,
  type SectionPresentation,
} from "./CaseStudyEditorialSection";

interface TimelineEntry {
  title: string;
  description: string;
  marker?: string;
  supporting?: ReactNode;
}

function DevelopmentTimeline({
  stages,
  headingAs,
  workflow = false,
}: {
  stages: readonly TimelineEntry[];
  headingAs: SectionHeadingLevel;
  workflow?: boolean;
}) {
  return (
    <ol
      role="list"
      className="story-timeline"
      data-workflow={workflow || undefined}
      data-story-timeline=""
    >
      {stages.map(({ title, description, marker, supporting }, index) => (
        <li key={index} data-story-stage="">
          <p
            className={marker ? "story-stage-date" : "story-stage-number"}
            aria-hidden={marker ? undefined : true}
          >
            {marker ?? String(index + 1).padStart(2, "0")}
          </p>
          <CaseStudySubheading headingAs={headingAs}>{title}</CaseStudySubheading>
          <div>
            <p className="cs-body">{description}</p>
            {supporting}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ProjectDevelopmentProcess({
  project,
  ...presentation
}: SectionPresentation & {
  project: Project;
  section: DevelopmentProcessCaseStudySection | ProcessCaseStudySection;
}) {
  const { section, headingAs } = presentation;
  const stages =
    section.type === "development-process"
      ? section.stages.map(({ title, description, date, imageId }) => {
          const image = getStoryImage(project.assets, imageId);
          return {
            title,
            description,
            marker: date,
            supporting: image && (
              <ProjectMediaFrame asset={image} sizes="(max-width: 768px) 92vw, 560px" />
            ),
          };
        })
      : section.steps.map(({ title, summary, step }) => ({
          title,
          description: summary,
          marker: step,
        }));

  return (
    <CaseStudyEditorialSection {...presentation} wide>
      <DevelopmentTimeline headingAs={headingAs} stages={stages} />
    </CaseStudyEditorialSection>
  );
}

export function ProjectWorkflow({
  project,
  anchorPrefix,
  ...presentation
}: SectionPresentation & {
  project: Project;
  section: WorkflowCaseStudySection;
  anchorPrefix: string;
}) {
  const technologies = new Map(
    getProjectTechnologies(project).map(({ technologyId, name }) => [technologyId, name])
  );
  const stages = presentation.section.steps.map(
    ({ title, description, imageId, technologyId, architecture }) => {
      const image = getStoryImage(project.assets, imageId);
      const diagramSection =
        architecture &&
        project.sections.find(({ id, hidden }) => id === architecture.sectionId && !hidden);
      const diagram =
        diagramSection?.type === "architecture" || diagramSection?.type === "solution"
          ? diagramSection.architecture
          : undefined;
      const node = diagram?.nodes.find(({ id }) => id === architecture?.nodeId);
      const technology = technologyId && technologies.get(technologyId);
      return {
        title,
        description,
        supporting: (
          <>
            {technology ? <p className="story-workflow-reference">{technology}</p> : null}
            {diagramSection && node ? (
              <a
                className="story-workflow-reference story-link"
                href={`#${anchorPrefix}${diagramSection.id}-node-${node.id}`}
              >
                {node.label} in the architecture
              </a>
            ) : null}
            {image ? (
              <ProjectMediaFrame asset={image} sizes="(max-width: 768px) 92vw, 560px" />
            ) : null}
          </>
        ),
      };
    }
  );

  return (
    <CaseStudyEditorialSection {...presentation} wide>
      <DevelopmentTimeline headingAs={presentation.headingAs} stages={stages} workflow />
    </CaseStudyEditorialSection>
  );
}
