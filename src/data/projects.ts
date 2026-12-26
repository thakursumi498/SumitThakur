/**
 * Thin compatibility facade delegating directly to the ONE canonical project registry
 * (`src/content/projects/index.ts`) and lookup library (`src/lib/projects/`).
 *
 * Do NOT author or duplicate project records here — edit `src/content/projects/<slug>.ts`.
 */
export { PROJECT_REGISTRY as projects } from "@/content/projects";
export {
  getAllProjects,
  getFeaturedProjects,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getProjectCategories,
  getProjectCategoryCounts,
  getProjectsByCategory,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getRelatedProjects,
  getSelectedWorkProjects,
  validateProject,
  validateProjectsCollection,
} from "@/lib/projects";
