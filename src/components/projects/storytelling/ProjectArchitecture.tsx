import { ARCHITECTURE_RELATIONSHIP_LABELS } from "@/lib/projects/architectureLayout";
import { getProjectTechnologies } from "@/lib/projects/caseStudyContent";
import type { ArchitectureCaseStudySection, ArchitectureDiagramModel, Project } from "@/types";
import { ProjectMediaFrame } from "../media/ProjectMediaFrame";
import {
  ArchitectureDiagram,
  ArchitectureLegend,
  ArchitectureNodeDetails,
} from "./ArchitectureDiagram";
import { ArchitectureExplorer } from "./ArchitectureExplorer";
import {
  CaseStudyEditorialSection,
  StoryFacts,
  StoryList,
  type SectionPresentation,
} from "./CaseStudyEditorialSection";
import { StoryDisclosure } from "./StoryDisclosure";

export function ArchitectureFigure({
  diagram,
  project,
  anchor,
}: {
  diagram: ArchitectureDiagramModel;
  project: Project;
  anchor: string;
}) {
  if (!diagram.nodes.length) return null;

  const names = new Map(diagram.nodes.map((node) => [node.id, node.label]));
  const technologyNames = Object.fromEntries(
    getProjectTechnologies(
      project,
      diagram.nodes.flatMap((node) => node.technologyIds ?? [])
    ).map(({ technologyId, name }) => [technologyId, name])
  );
  const titleId = `${anchor}-diagram-title`;

  return (
    <figure
      className="story-architecture"
      aria-labelledby={titleId}
      data-diagram-type={diagram.diagramType}
    >
      <figcaption className="story-architecture-caption">
        <p id={titleId} className="story-subtitle">
          {diagram.title}
        </p>
        {diagram.description ? <p className="cs-body">{diagram.description}</p> : null}
        <p className="cs-body">{diagram.accessibleSummary}</p>
      </figcaption>
      {diagram.interactive && diagram.nodes.length > 1 ? (
        <ArchitectureExplorer diagram={diagram} anchor={anchor} technologyNames={technologyNames} />
      ) : (
        <ArchitectureDiagram diagram={diagram} anchor={anchor} />
      )}
      <ArchitectureLegend edges={diagram.edges} />
      <StoryList items={diagram.annotations} />
      <StoryDisclosure title="Diagram in text">
        <dl className="story-diagram-text">
          {diagram.nodes.map((node) => (
            <div key={node.id}>
              <dt>{node.label}</dt>
              <dd>
                <ArchitectureNodeDetails node={node} technologies={technologyNames} />
              </dd>
            </div>
          ))}
        </dl>
        {diagram.edges.length ? (
          <ul className="story-list">
            {diagram.edges.map(({ id, source, target, direction, label, relationship }) => (
              <li key={id}>
                {names.get(source)}{" "}
                {direction === "none"
                  ? "and"
                  : direction === "both"
                    ? "in both directions with"
                    : "to"}{" "}
                {names.get(target)}. {ARCHITECTURE_RELATIONSHIP_LABELS[relationship]} · {label}
              </li>
            ))}
          </ul>
        ) : null}
        <StoryFacts
          rows={(diagram.groups ?? []).map(({ label, description }) => ({
            label,
            value: description,
          }))}
        />
      </StoryDisclosure>
    </figure>
  );
}

export function ProjectArchitecture({
  project,
  ...presentation
}: SectionPresentation & { project: Project; section: ArchitectureCaseStudySection }) {
  const { section, anchor } = presentation;
  return (
    <CaseStudyEditorialSection
      {...presentation}
      wide={Boolean(section.architecture || section.diagram)}
    >
      {section.summary ? <p className="cs-lead-statement">{section.summary}</p> : null}
      {section.architecture ? (
        <ArchitectureFigure diagram={section.architecture} project={project} anchor={anchor} />
      ) : null}
      {section.diagram ? (
        <ProjectMediaFrame asset={section.diagram} sizes="(max-width: 768px) 92vw, 1120px" />
      ) : null}
      {section.components?.length ? (
        <StoryFacts
          rows={section.components.map(({ name, responsibility }) => ({
            label: name,
            value: responsibility,
          }))}
        />
      ) : null}
    </CaseStudyEditorialSection>
  );
}
