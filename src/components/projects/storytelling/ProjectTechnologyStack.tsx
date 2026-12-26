import { TechnologyIcon } from "@/components/skills/TechnologyIcon";
import { TECHNOLOGY_CATEGORIES } from "@/config/technologies";
import { getProjectTechnologies } from "@/lib/projects/caseStudyContent";
import type {
  Project,
  TechnologyRationaleCaseStudySection,
  TechnologyStackCaseStudySection,
} from "@/types";
import {
  CaseStudyEditorialSection,
  StoryFacts,
  CaseStudySubheading,
  type SectionPresentation,
} from "./CaseStudyEditorialSection";

export function ProjectTechnologyStack({
  project,
  ...presentation
}: SectionPresentation & { project: Project; section: TechnologyStackCaseStudySection }) {
  const { section, headingAs } = presentation;
  const technologies = getProjectTechnologies(project, section.technologyIds);
  const categoryEntries = Object.entries(TECHNOLOGY_CATEGORIES);
  const groups =
    section.groups?.map(({ category, items }) => ({
      category,
      items: items.map((name) => ({
        name,
        icon: undefined,
        brandColor: undefined,
        officialUrl: undefined,
        usage: undefined,
        verifiedVersion: undefined,
      })),
    })) ??
    categoryEntries.map(([key, category]) => ({
      category,
      items: technologies.filter((item) => item.category === key),
    }));

  return (
    <CaseStudyEditorialSection {...presentation} wide>
      <div className="story-technology-grid">
        {groups
          .filter((group) => group.items.length > 0)
          .map(({ category, items }) => (
            <div className="story-technology-group" key={category}>
              <CaseStudySubheading headingAs={headingAs} className="cs-eyebrow">
                {category}
              </CaseStudySubheading>
              <ul>
                {items.map(({ name, icon, brandColor, officialUrl, usage, verifiedVersion }) => (
                  <li key={name}>
                    <div className="flex items-center gap-2.5">
                      {icon ? (
                        <TechnologyIcon
                          icon={icon}
                          brandColor={brandColor}
                          size="sm"
                          surface="light"
                        />
                      ) : null}
                      {officialUrl ? (
                        <a
                          className="story-technology-name"
                          href={officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {name}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <span className="story-technology-name">{name}</span>
                      )}
                    </div>
                    {verifiedVersion ? (
                      <p className="story-version">Version {verifiedVersion}</p>
                    ) : null}
                    {usage ? <p className="cs-body">{usage}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </CaseStudyEditorialSection>
  );
}

export function TechnologyRationale({
  project,
  ...presentation
}: SectionPresentation & { project: Project; section: TechnologyRationaleCaseStudySection }) {
  const technologyNames = new Map(
    getProjectTechnologies(project).map(({ technologyId, name }) => [technologyId, name])
  );

  return (
    <CaseStudyEditorialSection {...presentation}>
      <ul className="story-separated">
        {presentation.section.decisions.map(
          ({ technologyId, purpose, decision, tradeOff }, index) => (
            <li key={index}>
              <CaseStudySubheading headingAs={presentation.headingAs}>
                {technologyNames.get(technologyId)}
              </CaseStudySubheading>
              <StoryFacts
                rows={[
                  { label: "Use", value: purpose },
                  { label: "Decision", value: decision },
                  { label: "Trade-off", value: tradeOff },
                ]}
              />
            </li>
          )
        )}
      </ul>
    </CaseStudyEditorialSection>
  );
}
