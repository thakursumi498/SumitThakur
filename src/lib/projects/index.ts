export { DEFAULT_PROJECT_THEME, DARK_PROJECT_THEME_PRESET, defineProject } from "./defineProject";
export { compareProjectsByDisplayOrder, getPublishedProjects } from "./getPublishedProjects";
export {
  getAllProjects,
  getProjectCategories,
  getProjectCategoryCounts,
  getProjectsByCategory,
  getRelatedProjects,
} from "./getProjects";
export { getFeaturedProjects, getSelectedWorkProjects } from "./getFeaturedProjects";
export { getProjectBySlug, getPublishedProjectBySlug } from "./getProjectBySlug";
export {
  getNextProject,
  getPreviousProject,
  getProjectNavigationContext,
  getProjectNavigationOrder,
} from "./getNextProject";
export {
  collectProjectLinks,
  getPrimaryProjectExternalLink,
  getPublicProjectLinks,
  isSafeExternalUrl,
  isSectionContentEmpty,
  validateProject,
  validateProjectsCollection,
} from "./validateProject";
export {
  buildProjectJsonLd,
  buildProjectMetadata,
  serializeJsonLd,
  type ProjectJsonLd,
} from "./seo";
