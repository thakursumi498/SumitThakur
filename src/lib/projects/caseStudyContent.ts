import { TECHNOLOGIES, type TechnologyId } from "@/config/technologies";
import type {
  CaseStudySection,
  OverviewCaseStudySection,
  Project,
  ProjectAssets,
  ProjectFeatureMedia,
} from "@/types";

export function getProjectTechnologies(
  project: Pick<Project, "technologyUses">,
  ids?: readonly TechnologyId[]
) {
  return project.technologyUses.flatMap((usage) => {
    const { technologyId } = usage;
    if (!Object.hasOwn(TECHNOLOGIES, technologyId) || (ids && !ids.includes(technologyId))) {
      return [];
    }
    return [{ ...TECHNOLOGIES[technologyId], ...usage }];
  });
}

export function getStoryImages(assets: ProjectAssets) {
  return [
    assets.thumbnail,
    assets.hoverPreview,
    assets.cover,
    assets.logo,
    ...assets.desktopScreenshots,
    ...assets.mobileScreenshots,
    ...assets.gallery,
    ...assets.architectureDiagrams,
  ].filter((asset) => asset != null);
}

export function getStoryImage(assets: ProjectAssets, id?: string) {
  return id ? getStoryImages(assets).find((image) => image.id === id) : undefined;
}

export function getFeatureMedia(assets: ProjectAssets, media: ProjectFeatureMedia) {
  if (media.type === "video") {
    const asset = [assets.coverVideo, ...assets.videos].find(
      (video) => video?.id === media.assetId
    );
    return asset ? { ...media, asset } : undefined;
  }
  const asset = getStoryImage(assets, media.assetId);
  return asset ? { ...media, asset } : undefined;
}

export function getPublishedFeatures(project: Pick<Project, "features">, ids: readonly string[]) {
  return project.features
    .filter(({ id, publicationStatus }) => publicationStatus === "published" && ids.includes(id))
    .sort((a, b) => (a.displayOrder ?? ids.indexOf(a.id)) - (b.displayOrder ?? ids.indexOf(b.id)));
}

export function isSectionContentEmpty(
  section: CaseStudySection,
  allowFixtureMetrics = false
): boolean {
  switch (section.type) {
    case "overview":
      return !section.lead.trim() && !section.paragraphs?.some((paragraph) => paragraph.trim());
    case "rich-text":
      return !section.paragraphs.some((paragraph) => paragraph.trim());
    case "challenge":
    case "solution":
      return !section.statement.trim() && !section.points?.some((point) => point.trim());
    case "contribution":
      return !section.contributions.length;
    case "features":
      return !(section.featureIds ?? section.items)?.length;
    case "feature-explorer":
      return !section.featureIds.length;
    case "technology-stack":
      return section.groups
        ? !section.groups.some((group) => group.items.length)
        : section.technologyIds?.length === 0;
    case "technology-rationale":
      return !section.decisions.length;
    case "architecture":
      return (
        !section.summary?.trim() &&
        !section.components?.length &&
        !section.diagram &&
        !section.architecture?.nodes.length
      );
    case "workflow":
    case "process":
      return !section.steps.length;
    case "development-process":
      return !section.stages.length;
    case "engineering-challenges":
      return !section.challenges.length;
    case "technical-decision":
      return !section.decision.trim();
    case "technical-deep-dive":
      return !section.topics.length;
    case "code-example":
      return !section.code.trim();
    case "single-image":
      return !section.image?.src?.trim();
    case "image-grid":
    case "gallery":
    case "asymmetric-media":
      return !section.images.length;
    case "laptop":
    case "browser":
    case "tablet":
      return !section.screenshot?.src?.trim();
    case "phone":
      return !section.screens.length;
    case "multi-device":
      return (
        !section.primary?.src?.trim() ||
        (section.composition === "dual-desktop" && !section.secondary) ||
        (section.composition !== "dual-desktop" && !section.phone && !section.tablet)
      );
    case "full-width-media":
      return !section.image?.src?.trim() && !section.video?.src?.trim();
    case "feature-media":
      return !section.image?.src?.trim();
    case "video":
      return !section.video?.src?.trim();
    case "results":
      return (
        !section.summary?.trim() &&
        !section.items?.some(({ note }) => allowFixtureMetrics || note?.trim()) &&
        !section.outcomes?.length &&
        !section.metrics?.some(
          (metric) =>
            metric.publicationStatus === "verified" ||
            (allowFixtureMetrics && metric.publicationStatus === "fixture")
        )
      );
    case "quote":
      return !section.quote.trim();
    case "lessons-learned":
      return !section.items.length;
    case "future-improvements":
      return !section.plans.length;
    default: {
      const unsupported: never = section;
      throw new Error(
        `Unsupported case study section: ${String((unsupported as { type?: string }).type)}`
      );
    }
  }
}

export function getRenderableCaseStudySections(project: Project, allowFixtureMetrics = false) {
  return project.sections.filter((section) => {
    if (section.hidden || isSectionContentEmpty(section, allowFixtureMetrics)) return false;
    if (
      (section.type === "features" || section.type === "feature-explorer") &&
      section.featureIds
    ) {
      return getPublishedFeatures(project, section.featureIds).length > 0;
    }
    if (section.type === "technology-stack" && !section.groups) {
      return getProjectTechnologies(project, section.technologyIds).length > 0;
    }
    return true;
  });
}

export function getDefaultProjectOverview(project: Project): OverviewCaseStudySection | null {
  const lead = project.summary.trim();
  const description = project.description?.trim();
  if (!lead) return null;
  return {
    id: "overview",
    type: "overview",
    lead,
    paragraphs:
      description && description !== lead && description !== project.subtitle?.trim()
        ? [description]
        : undefined,
  };
}
