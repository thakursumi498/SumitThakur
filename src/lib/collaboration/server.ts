import "server-only";

import {
  collaborationOpportunitiesRegistry,
  engagementModelsRegistry,
  projectSuitabilityRegistry,
} from "@/data/collaboration";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getPublishedServicesPageData } from "@/lib/services/server";
import type { PublishedCollaborationSectionData } from "@/types/collaboration";
import type { TechnologyRelatedProject } from "@/types/technology";
import { buildCollaborationSectionData } from "./selectors";

/**
 * Server-only canonical loader for Collaboration Opportunities, Engagement Models & Suitability
 * (Prompt 30 Sections 40–45, 70).
 */
export function getPublishedCollaborationSectionData(): PublishedCollaborationSectionData {
  const servicesData = getPublishedServicesPageData();
  const projectsList = getPublishedProjects();

  const publishedServices = new Map(servicesData.services.map((s) => [s.id, s]));
  const publishedProjects = new Map<string, TechnologyRelatedProject>();

  for (const p of projectsList) {
    const summary: TechnologyRelatedProject = {
      id: p.id,
      slug: p.slug,
      title: p.title,
      category: p.primaryCategory,
      href: `/work/${p.slug}`,
      thumbnailSrc: p.assets.thumbnail?.src ?? p.assets.cover?.src ?? null,
    };
    publishedProjects.set(p.id, summary);
    if (!publishedProjects.has(p.slug)) publishedProjects.set(p.slug, summary);
  }

  return buildCollaborationSectionData({
    opportunities: collaborationOpportunitiesRegistry,
    engagementModels: engagementModelsRegistry,
    suitabilityItems: projectSuitabilityRegistry,
    publishedServices,
    publishedProjects,
    allowDevSpecimens: false,
  });
}
