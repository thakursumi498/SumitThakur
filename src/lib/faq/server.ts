import "server-only";

import { faqRegistry } from "@/data/faq";
import { getPublishedProcessPageData } from "@/lib/process/server";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getPublishedServicesPageData } from "@/lib/services/server";
import type { PublishedFAQSectionData } from "@/types/faq";
import type { TechnologyRelatedProject } from "@/types/technology";
import { buildFAQSectionData } from "./selectors";

/**
 * Server-only canonical loader for `/services#faq` (Prompt 30 Sections 6, 9, 70).
 */
export function getPublishedFAQSectionData(): PublishedFAQSectionData {
  const servicesData = getPublishedServicesPageData();
  const processData = getPublishedProcessPageData();
  const projectsList = getPublishedProjects();

  const publishedServices = new Map(servicesData.services.map((s) => [s.id, s]));
  const publishedProcessStages = new Map(processData.stages.map((s) => [s.id, s]));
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

  return buildFAQSectionData({
    items: faqRegistry,
    publishedServices,
    publishedProjects,
    publishedProcessStages,
    allowDevSpecimens: false,
  });
}
