import type { CSSProperties } from "react";
import {
  getFeatureMedia,
  getProjectTechnologies,
  getPublishedFeatures,
} from "@/lib/projects/caseStudyContent";
import type {
  FeatureExplorerCaseStudySection,
  FeaturesCaseStudySection,
  Project,
  ProjectFeature,
} from "@/types";
import { BrowserMockup } from "../devices/BrowserMockup";
import { LaptopMockup } from "../devices/LaptopMockup";
import { PhoneMockup } from "../devices/PhoneMockup";
import { resolveScreenRatio } from "../devices/deviceUtils";
import { MediaCaption } from "../media/MediaCaption";
import { ProjectMediaFrame } from "../media/ProjectMediaFrame";
import { ProjectVideo } from "../media/ProjectVideo";
import {
  CaseStudyEditorialSection,
  StoryFacts,
  StoryList,
  StoryParagraphs,
  CaseStudySubheading,
  type SectionHeadingLevel,
  type SectionPresentation,
} from "./CaseStudyEditorialSection";
import { ProjectFeatureExplorer } from "./ProjectFeatureExplorer";
import { StoryDisclosure } from "./StoryDisclosure";

type FeatureMedia = NonNullable<ReturnType<typeof getFeatureMedia>>;

function FeatureMediaContent({
  media,
  title,
  explorer,
}: {
  media: FeatureMedia;
  title: string;
  explorer: boolean;
}) {
  if (media.type === "video") {
    return (
      <ProjectVideo
        className="story-feature-video"
        video={{ ...media.asset, mode: "demo", autoplay: false, controls: true, preload: "none" }}
        title={title}
      />
    );
  }
  const { asset, enableLightbox } = media;
  switch (media.type) {
    case "browser":
      return (
        <BrowserMockup screenshot={asset} enableLightbox={enableLightbox} showCaption={!explorer} />
      );
    case "laptop":
      return (
        <LaptopMockup screenshot={asset} enableLightbox={enableLightbox} showCaption={!explorer} />
      );
    case "phone":
      return (
        <figure className="story-feature-phone">
          <PhoneMockup screen={asset} lightboxItems={enableLightbox ? [asset] : undefined} />
          {!explorer ? <MediaCaption caption={asset.caption} /> : null}
        </figure>
      );
    default:
      return (
        <ProjectMediaFrame
          asset={explorer ? { ...asset, objectFit: asset.objectFit ?? "contain" } : asset}
          sizes="(max-width: 768px) 92vw, 760px"
          aspectRatio={explorer ? "16:10" : undefined}
          enableReveal={!explorer}
          enableLightbox={enableLightbox}
          showCaption={!explorer}
        />
      );
  }
}

function FeatureArticle({
  feature,
  project,
  headingAs,
  explorer = false,
  reverse = false,
}: {
  feature: ProjectFeature;
  project: Project;
  headingAs: SectionHeadingLevel;
  explorer?: boolean;
  reverse?: boolean;
}) {
  const media = feature.media && getFeatureMedia(project.assets, feature.media);
  const screenRatio =
    media?.type === "browser"
      ? resolveScreenRatio(media.asset, 1.6, 1.2, 2.2)
      : media?.type === "laptop"
        ? resolveScreenRatio(media.asset, 1.6, 1.4, 1.9)
        : undefined;
  const technologies = feature.relatedTechnologies?.length
    ? getProjectTechnologies(project, feature.relatedTechnologies)
    : [];
  const hasDetails = Boolean(
    feature.implementationNotes?.length || feature.limitations?.length || technologies.length
  );

  return (
    <article
      className="story-feature"
      data-explorer-panel={explorer || undefined}
      data-feature-media={media?.type}
      data-reverse={reverse || undefined}
    >
      <div className="story-feature-copy">
        {feature.category ? <p className="cs-eyebrow">{feature.category}</p> : null}
        <CaseStudySubheading headingAs={headingAs} className="story-feature-title">
          {feature.title}
        </CaseStudySubheading>
        <StoryParagraphs
          paragraphs={[feature.summary, ...(feature.description ? [feature.description] : [])]}
        />
        {hasDetails ? (
          <StoryDisclosure title="Implementation details">
            <StoryParagraphs paragraphs={feature.implementationNotes} />
            <StoryFacts
              rows={[
                { label: "Technologies", value: technologies.map(({ name }) => name).join(" · ") },
                {
                  label: "Limitations",
                  value: feature.limitations?.length ? (
                    <StoryList items={feature.limitations} />
                  ) : null,
                },
              ]}
            />
          </StoryDisclosure>
        ) : null}
      </div>
      {media ? (
        <div className="story-feature-media">
          <div
            className="story-feature-stage"
            style={
              screenRatio ? ({ "--story-screen-ratio": screenRatio } as CSSProperties) : undefined
            }
          >
            <FeatureMediaContent media={media} title={feature.title} explorer={explorer} />
          </div>
          {explorer && media.type !== "video" ? (
            <MediaCaption caption={media.asset.caption} />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export function ProjectFeatureShowcase({
  project,
  ...presentation
}: SectionPresentation & {
  project: Project;
  section: FeaturesCaseStudySection | FeatureExplorerCaseStudySection;
}) {
  const { section, headingAs } = presentation;
  const features = section.featureIds ? getPublishedFeatures(project, section.featureIds) : [];
  const legacy = section.type === "features" ? section.items : undefined;

  return (
    <CaseStudyEditorialSection
      {...presentation}
      wide={features.some((feature) => feature.media) || section.type === "feature-explorer"}
    >
      {section.type === "feature-explorer" && features.length > 1 ? (
        <ProjectFeatureExplorer
          anchor={presentation.anchor}
          label={section.heading ?? presentation.label}
          panels={features.map((feature) => ({
            id: feature.id,
            title: feature.title,
            content: (
              <FeatureArticle feature={feature} project={project} headingAs={headingAs} explorer />
            ),
          }))}
        />
      ) : features.length ? (
        <div className="story-feature-list">
          {features.map((feature, index) => (
            <FeatureArticle
              key={feature.id}
              feature={feature}
              project={project}
              headingAs={headingAs}
              reverse={
                section.type === "features" &&
                Boolean(section.featureIds && section.alternate) &&
                index % 2 === 1
              }
            />
          ))}
        </div>
      ) : legacy?.length ? (
        <ul className="story-separated">
          {legacy.map(({ title, description }, index) => (
            <li key={index}>
              <CaseStudySubheading headingAs={headingAs}>{title}</CaseStudySubheading>
              {description ? <StoryParagraphs paragraphs={[description]} /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </CaseStudyEditorialSection>
  );
}
