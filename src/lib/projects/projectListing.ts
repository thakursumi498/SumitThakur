import type { Project, ProjectListing, ProjectMedia } from "@/types";

export function toProjectListing({
  id,
  slug,
  name,
  shortDescription,
  category,
  filterCategories,
  published,
  year,
  backgroundColor,
  assets,
}: Project): ProjectListing {
  return {
    id,
    slug,
    name,
    shortDescription,
    category,
    filterCategories,
    published,
    year,
    backgroundColor,
    assets: { thumbnail: assets.thumbnail, hoverPreview: assets.hoverPreview, cover: assets.cover },
  };
}

export function getProjectCaseStudyHref(project: Pick<ProjectListing, "slug">): string {
  return `/work/${project.slug}`;
}

export function getProjectPreviewMedia({
  assets,
}: Pick<ProjectListing, "assets">): ProjectMedia | null {
  return assets.hoverPreview ?? assets.thumbnail ?? assets.cover ?? null;
}

export function getProjectThumbnailMedia({
  assets,
}: Pick<ProjectListing, "assets">): ProjectMedia | null {
  return assets.thumbnail ?? assets.cover ?? assets.hoverPreview ?? null;
}

/** Project endings prioritize the approved listing thumbnail, then the cover. */
export function getNextProjectMedia(
  assets: Pick<Project["assets"], "thumbnail" | "cover">
): ProjectMedia | null {
  return (
    [assets.thumbnail, assets.cover].find(
      (asset) =>
        asset?.src.trim() &&
        asset.alt.trim() &&
        Number.isFinite(asset.width) &&
        asset.width > 0 &&
        Number.isFinite(asset.height) &&
        asset.height > 0
    ) ?? null
  );
}
