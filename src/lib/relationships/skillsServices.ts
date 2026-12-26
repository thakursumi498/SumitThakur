import type {
  PublishedService,
  PublishedServiceProject,
  PublishedServiceTechnology,
} from "@/types/service";

export interface SkillsToServiceLink {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly href: string;
  readonly contactHref: string;
}

function toServiceLink(service: PublishedService): SkillsToServiceLink {
  return {
    id: service.id,
    slug: service.slug,
    title: service.title,
    shortTitle: service.shortTitle,
    href: `/services#${service.anchorId}`,
    contactHref: service.contactHref,
  };
}

/**
 * Resolves published Services linked to a given canonical Technology ID (Prompt 30 Section 48–49).
 */
export function getPublishedServicesForTechnology(
  publishedServices: readonly PublishedService[],
  technologyId: string
): readonly SkillsToServiceLink[] {
  return publishedServices
    .filter((s) => s.technologies.some((t) => t.id === technologyId))
    .map(toServiceLink);
}

/**
 * Resolves published Services linked to a given published Capability ID.
 */
export function getPublishedServicesForCapability(
  publishedServices: readonly PublishedService[],
  capabilityId: string
): readonly SkillsToServiceLink[] {
  return publishedServices
    .filter((s) => s.capabilities.some((c) => c.id === capabilityId))
    .map(toServiceLink);
}

/**
 * Resolves published Technologies linked to a given published Service.
 */
export function getPublishedTechnologiesForService(
  service: PublishedService
): readonly PublishedServiceTechnology[] {
  return service.technologies;
}

/**
 * Resolves published Projects demonstrating a given published Service.
 */
export function getPublishedProjectsForService(
  service: PublishedService
): readonly PublishedServiceProject[] {
  return service.relatedProjects;
}
