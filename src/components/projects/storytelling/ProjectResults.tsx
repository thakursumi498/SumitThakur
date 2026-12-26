import { createProjectMetricFormatter } from "@/lib/projects/projectMetric";
import type { ProjectMetricData, ResultsCaseStudySection } from "@/types";
import {
  CaseStudyEditorialSection,
  StoryParagraphs,
  CaseStudySubheading,
  type SectionPresentation,
} from "./CaseStudyEditorialSection";
import { AnimatedMetricValue } from "./ProjectMetric";

function ProjectMetric({ metric }: { metric: ProjectMetricData }) {
  const format = createProjectMetricFormatter(metric);
  const finalValue = format(metric.value);
  const showAnimation =
    metric.animate && metric.baseline !== undefined && metric.baseline !== metric.value;
  const comparison =
    metric.baseline !== undefined ? `Baseline ${format(metric.baseline)}` : undefined;
  const measurement = [comparison, metric.method, metric.period].filter(Boolean).join(" · ");

  return (
    <div className="story-metric" data-project-metric="">
      <dt>{metric.label}</dt>
      <dd>
        <p className="story-metric-value">
          {showAnimation ? (
            <>
              <span className="sr-only">{finalValue}</span>
              <AnimatedMetricValue
                metric={{
                  value: metric.value,
                  baseline: metric.baseline,
                  decimals: metric.decimals,
                  unit: metric.unit,
                }}
                finalValue={finalValue}
              />
            </>
          ) : (
            finalValue
          )}
        </p>
        <p className="cs-body">{metric.context}</p>
        {measurement ? <p className="story-metric-method">{measurement}</p> : null}
      </dd>
    </div>
  );
}

export function ProjectResults({
  allowFixtureMetrics,
  ...presentation
}: SectionPresentation & { section: ResultsCaseStudySection; allowFixtureMetrics: boolean }) {
  const { section } = presentation;
  const metrics = section.metrics?.filter(
    ({ publicationStatus }) =>
      publicationStatus === "verified" || (allowFixtureMetrics && publicationStatus === "fixture")
  );
  const legacy = section.items?.filter(({ note }) => allowFixtureMetrics || note?.trim());

  return (
    <CaseStudyEditorialSection {...presentation} wide={Boolean(metrics?.length || legacy?.length)}>
      {section.summary ? <p className="cs-lead-statement">{section.summary}</p> : null}
      {metrics?.length || legacy?.length ? (
        <dl className="story-metrics-grid">
          {metrics?.map((metric, index) => (
            <ProjectMetric key={index} metric={metric} />
          ))}
          {legacy?.map(({ label, value, note }, index) => (
            <div className="story-metric" key={index}>
              <dt>{label}</dt>
              <dd>
                <p className="story-metric-value">{value}</p>
                {note ? <p className="cs-body">{note}</p> : null}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {section.outcomes?.length ? (
        <ul className="story-separated">
          {section.outcomes.map(({ title, description }, index) => (
            <li key={index}>
              <CaseStudySubheading headingAs={presentation.headingAs}>{title}</CaseStudySubheading>
              <StoryParagraphs paragraphs={[description]} />
            </li>
          ))}
        </ul>
      ) : null}
    </CaseStudyEditorialSection>
  );
}
