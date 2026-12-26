import {
  getAllProjects,
  getFeaturedProjects,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getSelectedWorkProjects,
} from "@/lib/projects";
export {
  getProjectCaseStudyHref,
  getProjectPreviewMedia,
  getProjectThumbnailMedia,
} from "@/lib/projects/projectListing";

export interface ProjectAssetSpec {
  projectId: string;
  slug: string;
  thumbnailPath: string;
  previewPath: string;
  coverPath: string;
  recommendedPreviewSize: string;
  aspectRatio: "4:3";
}

/**
 * Expected verified asset paths for every published project in the canonical registry
 * (`src/content/projects/`). Placing authentic WebP/AVIF captures at these paths and linking
 * them inside `src/content/projects/<slug>.ts` activates imagery across Selected Work,
 * Work Archive, and Case Studies simultaneously.
 */
export const PROJECT_ASSET_SPECS: readonly ProjectAssetSpec[] = getPublishedProjects().map(
  (project) => ({
    projectId: project.id,
    slug: project.slug,
    thumbnailPath: `/images/projects/${project.slug}/thumbnail.webp`,
    previewPath: `/images/projects/${project.slug}/preview.webp`,
    coverPath: `/images/projects/${project.slug}/cover.webp`,
    recommendedPreviewSize: "1200 × 900 px (4:3, WebP/AVIF)",
    aspectRatio: "4:3",
  })
);

/**
 * Returns the exact count of published projects for dynamic `More work` and archive counters.
 */
export function getPublishedProjectCount(): number {
  return getPublishedProjects().length;
}

export {
  getAllProjects,
  getFeaturedProjects,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getSelectedWorkProjects,
};
