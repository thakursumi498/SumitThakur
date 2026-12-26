import type { ReactNode } from "react";
import type {
  ChallengeCaseStudySection,
  CodeExampleCaseStudySection,
  ContributionCaseStudySection,
  EngineeringChallengesCaseStudySection,
  FutureImprovementsCaseStudySection,
  LessonsLearnedCaseStudySection,
  Project,
  QuoteCaseStudySection,
  RichTextCaseStudySection,
  SolutionCaseStudySection,
  TechnicalDecisionCaseStudySection,
  TechnicalDeepDiveCaseStudySection,
} from "@/types";
import { ProjectMediaFrame } from "../media/ProjectMediaFrame";
import {
  CaseStudyEditorialSection,
  StoryFacts,
  StoryList,
  StoryParagraphs,
  CaseStudySubheading,
  type SectionPresentation,
} from "./CaseStudyEditorialSection";
import { ArchitectureFigure } from "./ProjectArchitecture";
import { StoryDisclosure } from "./StoryDisclosure";

type NarrativeProps<T> = SectionPresentation & { section: T };

function StoryStatement({
  presentation,
  children,
}: {
  presentation: NarrativeProps<ChallengeCaseStudySection | SolutionCaseStudySection>;
  children?: ReactNode;
}) {
  const { section } = presentation;
  const heading = section.heading?.trim() || section.statement.trim() || presentation.label;
  return (
    <CaseStudyEditorialSection {...presentation} heading={heading}>
      {section.statement && section.statement !== heading ? (
        <p className="cs-lead-statement">{section.statement}</p>
      ) : null}
      <StoryParagraphs paragraphs={section.paragraphs} />
      <StoryList items={section.points} />
      {children}
      {section.image ? (
        <ProjectMediaFrame asset={section.image} sizes="(max-width: 768px) 92vw, 760px" />
      ) : null}
    </CaseStudyEditorialSection>
  );
}

export function ProjectChallenge(presentation: NarrativeProps<ChallengeCaseStudySection>) {
  const { painPoints, constraints } = presentation.section;
  return (
    <StoryStatement presentation={presentation}>
      {painPoints?.length ? (
        <div>
          <CaseStudySubheading headingAs={presentation.headingAs}>
            User pain points
          </CaseStudySubheading>
          <StoryList items={painPoints} />
        </div>
      ) : null}
      {constraints?.length ? (
        <div>
          <CaseStudySubheading headingAs={presentation.headingAs}>Constraints</CaseStudySubheading>
          <StoryList items={constraints} />
        </div>
      ) : null}
    </StoryStatement>
  );
}

export function ProjectSolution({
  project,
  ...presentation
}: NarrativeProps<SolutionCaseStudySection> & { project: Project }) {
  const { capabilities, architecture } = presentation.section;
  return (
    <StoryStatement presentation={presentation}>
      <StoryList items={capabilities} />
      {architecture ? (
        <ArchitectureFigure diagram={architecture} project={project} anchor={presentation.anchor} />
      ) : null}
    </StoryStatement>
  );
}

const CONTRIBUTION_LABELS = {
  personal: "My contribution",
  team: "Team contribution",
  "existing-infrastructure": "Existing infrastructure",
  "third-party": "Third-party services",
  "open-source": "Open-source dependencies",
  "external-design": "External design",
} as const;

export function ProjectContribution(presentation: NarrativeProps<ContributionCaseStudySection>) {
  const { section } = presentation;
  return (
    <CaseStudyEditorialSection {...presentation}>
      {section.statement ? <p className="cs-lead-statement">{section.statement}</p> : null}
      <StoryFacts
        rows={section.contributions.map(({ scope, description }) => ({
          label: CONTRIBUTION_LABELS[scope],
          value: description,
        }))}
      />
    </CaseStudyEditorialSection>
  );
}

export function ProjectRichText(presentation: NarrativeProps<RichTextCaseStudySection>) {
  return (
    <CaseStudyEditorialSection {...presentation}>
      <StoryParagraphs paragraphs={presentation.section.paragraphs} />
      {presentation.section.callout ? (
        <p className="story-callout">{presentation.section.callout}</p>
      ) : null}
    </CaseStudyEditorialSection>
  );
}

export function ProjectQuote(presentation: NarrativeProps<QuoteCaseStudySection>) {
  const { quote, attribution, role } = presentation.section;
  return (
    <CaseStudyEditorialSection {...presentation}>
      <figure className="story-quote">
        <blockquote>
          <p className="cs-lead-statement">{quote}</p>
        </blockquote>
        {attribution ? (
          <figcaption>{[attribution, role].filter(Boolean).join(" · ")}</figcaption>
        ) : null}
      </figure>
    </CaseStudyEditorialSection>
  );
}

export function EngineeringChallenges(
  presentation: NarrativeProps<EngineeringChallengesCaseStudySection>
) {
  return (
    <CaseStudyEditorialSection {...presentation}>
      <ul className="story-separated">
        {presentation.section.challenges.map((challenge, index) => (
          <li key={index}>
            <CaseStudySubheading headingAs={presentation.headingAs}>
              {challenge.title}
            </CaseStudySubheading>
            <StoryParagraphs paragraphs={[challenge.context]} />
            <StoryFacts
              rows={[
                { label: "Technical difficulty", value: challenge.difficulty },
                { label: "Approach", value: challenge.approach },
                { label: "Implementation", value: challenge.implementation },
                { label: "Trade-off", value: challenge.tradeOff },
                { label: "Outcome", value: challenge.outcome },
              ]}
            />
          </li>
        ))}
      </ul>
    </CaseStudyEditorialSection>
  );
}

const DECISION_STATUS_LABELS = {
  adopted: "Adopted",
  superseded: "Superseded",
  retrospective: "Retrospective",
} as const;

export function TechnicalDecision(presentation: NarrativeProps<TechnicalDecisionCaseStudySection>) {
  const { context, decision, status, alternatives, tradeOffs, consequences } = presentation.section;
  return (
    <CaseStudyEditorialSection {...presentation}>
      <StoryFacts
        rows={[
          { label: "Status", value: status && DECISION_STATUS_LABELS[status] },
          { label: "Context", value: context },
          { label: status === "retrospective" ? "Reflection" : "Decision", value: decision },
          {
            label: "Alternatives",
            value: alternatives?.length ? <StoryList items={alternatives} /> : null,
          },
          {
            label: "Trade-offs",
            value: tradeOffs?.length ? <StoryList items={tradeOffs} /> : null,
          },
          {
            label: "Consequences",
            value: consequences?.length ? <StoryList items={consequences} /> : null,
          },
        ]}
      />
    </CaseStudyEditorialSection>
  );
}

export function TechnicalDeepDive(presentation: NarrativeProps<TechnicalDeepDiveCaseStudySection>) {
  return (
    <CaseStudyEditorialSection {...presentation}>
      <div className="story-disclosures">
        {presentation.section.topics.map(({ title, paragraphs }, index) => (
          <StoryDisclosure key={index} title={title}>
            <StoryParagraphs paragraphs={paragraphs} />
          </StoryDisclosure>
        ))}
      </div>
    </CaseStudyEditorialSection>
  );
}

export function ProjectCodeExample(presentation: NarrativeProps<CodeExampleCaseStudySection>) {
  const { code, language, provenance } = presentation.section;
  return (
    <CaseStudyEditorialSection {...presentation}>
      <figure className="story-code">
        <figcaption>
          {provenance === "illustrative" ? "Illustrative code" : "Project excerpt"} · {language}
        </figcaption>
        <div
          className="story-code-scroll"
          role="region"
          tabIndex={0}
          aria-label={`${language} code`}
          data-lenis-prevent=""
        >
          <pre>
            <code>{code}</code>
          </pre>
        </div>
      </figure>
    </CaseStudyEditorialSection>
  );
}

export function ProjectLessons(presentation: NarrativeProps<LessonsLearnedCaseStudySection>) {
  return (
    <CaseStudyEditorialSection {...presentation}>
      <ul className="story-separated">
        {presentation.section.items.map(({ title, insight }, index) => (
          <li key={index}>
            <CaseStudySubheading headingAs={presentation.headingAs}>{title}</CaseStudySubheading>
            <StoryParagraphs paragraphs={[insight]} />
          </li>
        ))}
      </ul>
    </CaseStudyEditorialSection>
  );
}

const PLAN_STATUS_LABELS = {
  planned: "Planned",
  exploring: "Exploring",
  "in-progress": "In progress",
  deferred: "Deferred",
} as const;

export function ProjectFutureImprovements(
  presentation: NarrativeProps<FutureImprovementsCaseStudySection>
) {
  return (
    <CaseStudyEditorialSection {...presentation}>
      <ul className="story-separated">
        {presentation.section.plans.map(({ title, description, status }, index) => (
          <li key={index}>
            <p className="cs-eyebrow">{PLAN_STATUS_LABELS[status]}</p>
            <CaseStudySubheading headingAs={presentation.headingAs}>{title}</CaseStudySubheading>
            <StoryParagraphs paragraphs={[description]} />
          </li>
        ))}
      </ul>
    </CaseStudyEditorialSection>
  );
}
