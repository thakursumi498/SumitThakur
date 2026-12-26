import { servicesConfig } from "@/config/services";
import { TECHNOLOGIES } from "@/config/technologies";
import type {
  PublishedService,
  PublishedServiceCapability,
  PublishedServiceProject,
  PublishedServiceTechnology,
  PublishedServicesPageData,
  ServiceAccordionAction,
  ServiceAccordionState,
  ServiceCapabilitySource,
  ServiceContactOption,
  ServiceMediaAsset,
  ServiceNavigationItem,
  ServiceRecord,
} from "@/types/service";
import type { PublishedTechnology, TechnologyRelatedProject } from "@/types/technology";

function compareServices(
  a: { displayOrder: number; title: string; id: string },
  b: { displayOrder: number; title: string; id: string }
): number {
  if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
  const titleCmp = a.title.localeCompare(b.title);
  if (titleCmp !== 0) return titleCmp;
  return a.id.localeCompare(b.id);
}

export function buildServiceAnchorId(slug: string): string {
  return `service-${slug}`;
}

export function buildServiceContactHref(
  slug: string,
  includeContext = servicesConfig.contact.includeServiceContext
): string {
  const base = servicesConfig.contact.route;
  if (!includeContext || !slug.trim()) return base;
  return `${base}?service=${encodeURIComponent(slug.trim().toLowerCase())}`;
}

export interface BuildServicesDataInput {
  readonly services: readonly ServiceRecord[];
  readonly publishedTechnologies?: ReadonlyMap<string, PublishedTechnology>;
  readonly publishedCapabilities?: ReadonlyMap<string, ServiceCapabilitySource>;
  readonly publishedProjects?: ReadonlyMap<string, TechnologyRelatedProject>;
  readonly allPublishedProjects?: readonly TechnologyRelatedProject[];
  readonly mediaExistsCheck?: (src: string) => boolean;
  readonly allowDevSpecimens?: boolean;
}

function sanitizeMedia(
  media: ServiceMediaAsset | undefined,
  allowDevSpecimens: boolean,
  mediaExistsCheck?: (src: string) => boolean
): ServiceMediaAsset | null {
  if (!media) return null;
  if (media.publicationStatus !== "published") return null;
  if (!allowDevSpecimens && media.devSpecimen) return null;

  if (media.src) {
    const isData = media.src.startsWith("data:image/svg+xml");
    if (isData && !allowDevSpecimens) return null;
    if (!isData && mediaExistsCheck && !mediaExistsCheck(media.src)) {
      // Degrade missing image file cleanly to typography-led visual rather than broken image
      return {
        ...media,
        src: undefined,
        type: "typography-led",
      };
    }
  }
  return media;
}

/**
 * Pure canonical selector returning ALL service records (sorted deterministically, non-mutating).
 */
export function getAllServices(services: readonly ServiceRecord[]): readonly ServiceRecord[] {
  return [...services].sort(compareServices);
}

/**
 * Pure canonical selector building sanitized public `PublishedService` models
 * (Prompt 28 Sections 8 & 12).
 */
export function getPublishedServices(input: BuildServicesDataInput): readonly PublishedService[] {
  const {
    services,
    publishedTechnologies,
    publishedCapabilities,
    publishedProjects,
    mediaExistsCheck,
    allowDevSpecimens = false,
  } = input;

  const eligible = services
    .filter((s) => s.publicationStatus === "published" && (allowDevSpecimens || !s.devSpecimen))
    .sort(compareServices);

  return eligible.map((service, idx): PublishedService => {
    const formattedNumber = String(idx + 1).padStart(2, "0");
    const anchorId = buildServiceAnchorId(service.slug);

    const technologies: PublishedServiceTechnology[] = [];
    const seenTech = new Set<string>();
    for (const tid of service.relatedTechnologyIds ?? []) {
      if (seenTech.has(tid)) continue;
      const pubTech = publishedTechnologies?.get(tid);
      if (pubTech) {
        seenTech.add(tid);
        technologies.push({
          id: pubTech.id,
          slug: pubTech.slug,
          name: pubTech.name,
          shortName: pubTech.shortName,
          brandColor: pubTech.brandColor,
          icon: pubTech.icon,
        });
      } else if (allowDevSpecimens && tid in TECHNOLOGIES) {
        const vocab = TECHNOLOGIES[tid as keyof typeof TECHNOLOGIES];
        seenTech.add(tid);
        technologies.push({
          id: vocab.id,
          slug: vocab.slug,
          name: vocab.name,
          shortName: vocab.shortName,
          brandColor: vocab.brandColor,
          icon: vocab.icon,
        });
      }
    }

    const capabilities: PublishedServiceCapability[] = [];
    const seenCap = new Set<string>();
    for (const cid of service.relatedCapabilityIds ?? []) {
      if (seenCap.has(cid)) continue;
      const cap = publishedCapabilities?.get(cid);
      if (cap) {
        seenCap.add(cid);
        capabilities.push({
          id: cap.id,
          title: cap.title,
          description: cap.description,
        });
      }
    }

    const relatedProjects: PublishedServiceProject[] = [];
    const seenProj = new Set<string>();
    for (const pid of service.relatedProjectIds ?? []) {
      if (seenProj.has(pid)) continue;
      const proj = publishedProjects?.get(pid);
      if (proj) {
        seenProj.add(pid);
        relatedProjects.push({ ...proj });
      }
    }

    const deliverables = [...(service.deliverables ?? [])].sort(
      (a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id)
    );

    const media = sanitizeMedia(service.media, allowDevSpecimens, mediaExistsCheck);
    const previewMedia = sanitizeMedia(service.previewMedia, allowDevSpecimens, mediaExistsCheck);

    return {
      id: service.id,
      slug: service.slug,
      anchorId,
      formattedNumber,
      title: service.title,
      shortTitle: service.shortTitle,
      summary: service.summary,
      description: service.description,
      category: service.category,
      categoryLabel: service.categoryLabel,
      displayOrder: service.displayOrder,
      featured: service.featured,
      eyebrow: service.eyebrow,
      problemStatement: service.problemStatement,
      approachSummary: service.approachSummary,
      deliverables,
      useCases: [...(service.useCases ?? [])],
      idealCollaborators: [...(service.idealCollaborators ?? [])],
      capabilities,
      technologies,
      relatedProjects,
      media,
      previewMedia,
      visualTheme: service.visualTheme ?? "light",
      engagementNotes: service.engagementNotes,
      ctaLabel: service.ctaLabel ?? `Discuss ${service.shortTitle}`,
      contactSubject: service.contactSubject ?? service.title,
      contactHref: buildServiceContactHref(service.slug),
    };
  });
}

export function getFeaturedServices(
  services: readonly PublishedService[],
  limit = servicesConfig.homepagePreview.maximumServices
): readonly PublishedService[] {
  const featured = services.filter((s) => s.featured);
  const chosen = featured.length > 0 ? featured : services;
  return chosen.slice(0, limit);
}

export function getServiceById(
  services: readonly ServiceRecord[],
  id: string
): ServiceRecord | null {
  return services.find((s) => s.id === id) ?? null;
}

export function getServiceBySlug(
  services: readonly ServiceRecord[],
  slug: string
): ServiceRecord | null {
  const norm = slug.trim().toLowerCase();
  return services.find((s) => s.slug.toLowerCase() === norm) ?? null;
}

export function getPublishedServiceBySlug(
  services: readonly PublishedService[],
  slug: string | null | undefined
): PublishedService | null {
  if (!slug) return null;
  const norm = slug.trim().toLowerCase();
  if (!norm) return null;
  return services.find((s) => s.slug.toLowerCase() === norm) ?? null;
}

export function getServiceCapabilities(
  service: PublishedService
): readonly PublishedServiceCapability[] {
  return [...service.capabilities];
}

export function getServiceTechnologies(
  service: PublishedService
): readonly PublishedServiceTechnology[] {
  return [...service.technologies];
}

export function getServiceProjects(service: PublishedService): readonly PublishedServiceProject[] {
  return [...service.relatedProjects];
}

export function getServicesByCapability(
  services: readonly PublishedService[],
  capabilityId: string
): readonly PublishedService[] {
  return services.filter((s) => s.capabilities.some((c) => c.id === capabilityId));
}

export function getServiceContactOptions(
  services: readonly PublishedService[]
): readonly ServiceContactOption[] {
  return services.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    contactSubject: s.contactSubject,
  }));
}

export function getServiceNavigationItems(
  services: readonly PublishedService[]
): readonly ServiceNavigationItem[] {
  return services.map((s) => ({
    id: s.id,
    slug: s.slug,
    anchorId: s.anchorId,
    formattedNumber: s.formattedNumber,
    title: s.title,
    shortTitle: s.shortTitle,
  }));
}

/**
 * Safe validator for `/contact?service=<slug>` query parameters (Prompt 28 Section 60).
 * Rejects arbitrary strings, unpublished slugs, or injection attempts cleanly.
 */
export function resolveContactServiceContext(
  services: readonly PublishedService[],
  rawParam: string | null | undefined
): ServiceContactOption | null {
  const match = getPublishedServiceBySlug(services, rawParam);
  if (!match) return null;
  return {
    id: match.id,
    slug: match.slug,
    title: match.title,
    contactSubject: match.contactSubject,
  };
}

/**
 * Resolves hash `#service-<slug>` or raw slug deep links cleanly against published services.
 */
export function resolveDeepLinkedServiceId(
  services: readonly PublishedService[],
  rawHashOrSlug: string | null | undefined
): string | null {
  if (!rawHashOrSlug) return null;
  const cleaned = rawHashOrSlug
    .trim()
    .replace(/^#/, "")
    .replace(/^service-/, "")
    .toLowerCase();
  if (!cleaned) return null;
  const match = services.find(
    (s) => s.slug.toLowerCase() === cleaned || s.id.toLowerCase() === cleaned
  );
  return match ? match.id : null;
}

/**
 * Pure single-open WAI-ARIA accordion state reducer supporting collapse-all,
 * rapid switches, deep-link expansion, and clean resets (Prompt 28 Sections 24–25 & 97).
 */
export function reduceServiceAccordionState(
  state: ServiceAccordionState,
  action: ServiceAccordionAction,
  validServiceIds: ReadonlySet<string>
): ServiceAccordionState {
  switch (action.type) {
    case "toggle": {
      if (!validServiceIds.has(action.serviceId)) return state;
      const nextExpanded = state.expandedServiceId === action.serviceId ? null : action.serviceId;
      return {
        expandedServiceId: nextExpanded,
        hoveredServiceId: nextExpanded ? null : state.hoveredServiceId,
      };
    }
    case "expand": {
      if (!validServiceIds.has(action.serviceId)) return state;
      return {
        expandedServiceId: action.serviceId,
        hoveredServiceId: null,
      };
    }
    case "collapse-all":
      return { ...state, expandedServiceId: null };
    case "hover":
      return {
        ...state,
        hoveredServiceId:
          action.serviceId && validServiceIds.has(action.serviceId) ? action.serviceId : null,
      };
    case "reset":
      return { expandedServiceId: null, hoveredServiceId: null };
  }
}

export function buildServicesPageData(input: BuildServicesDataInput): PublishedServicesPageData {
  const services = getPublishedServices(input);
  const featuredServices = getFeaturedServices(services);
  const featuredService =
    servicesConfig.featuredService.enabled && services.some((s) => s.featured)
      ? (services.find((s) => s.featured) ?? null)
      : null;

  // Deduplicate verified related projects across published services, or fall back to top 4 published projects
  const relatedMap = new Map<string, PublishedServiceProject>();
  for (const service of services) {
    for (const proj of service.relatedProjects) {
      if (!relatedMap.has(proj.id)) relatedMap.set(proj.id, proj);
    }
  }
  const relatedWorkProjects =
    relatedMap.size > 0
      ? Array.from(relatedMap.values()).slice(0, 4)
      : (input.allPublishedProjects ?? []).slice(0, 4);

  return {
    services,
    featuredService,
    featuredServices,
    relatedWorkProjects,
    contactOptions: getServiceContactOptions(services),
    navigationItems: getServiceNavigationItems(services),
    totalPublishedCount: services.length,
  };
}
