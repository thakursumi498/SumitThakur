import { skillsConfig, TECHNOLOGY_USAGE_LABELS } from "@/config/skills";
import { SKILL_CATEGORIES, SKILL_CATEGORY_MAP } from "@/config/technologies";
import type {
  EngineeringCapability,
  PublishedEngineeringCapability,
  PublishedSkillsPageData,
  PublishedTechnology,
  PublishedTechnologyCategory,
  SkillCategoryId,
  TechnologyExplorerView,
  TechnologyPeerRef,
  TechnologyRecord,
  TechnologyRelatedCredential,
  TechnologyRelatedExperience,
  TechnologyRelatedProject,
  TechnologyUsageStatus,
} from "@/types/technology";
import { isSafeTechnologyUrl } from "./validation";

export interface BuildSkillsDataInput {
  readonly technologies: readonly TechnologyRecord[];
  readonly capabilities: readonly EngineeringCapability[];
  /** Published projects indexed by ID (and optionally slug) */
  readonly projectMap: ReadonlyMap<string, TechnologyRelatedProject>;
  /** Reverse map derived canonically from published `project.technologyUses` */
  readonly projectUsesByTechId?: ReadonlyMap<string, readonly TechnologyRelatedProject[]>;
  /** Published professional roles indexed by ID */
  readonly experienceMap: ReadonlyMap<string, TechnologyRelatedExperience>;
  /** Reverse map derived canonically from published `role.technologyIds` */
  readonly experienceUsesByTechId?: ReadonlyMap<string, readonly TechnologyRelatedExperience[]>;
  /** Published credentials indexed by ID */
  readonly credentialMap: ReadonlyMap<string, TechnologyRelatedCredential>;
  /** Strictly false in production; true only inside dev-only playgrounds */
  readonly allowDevSpecimens?: boolean;
}

function isEligible(
  record: { approvalStatus: string; published: boolean; devSpecimen?: boolean },
  allowDevSpecimens: boolean
): boolean {
  if (record.approvalStatus !== "published" || record.published !== true) return false;
  if (record.devSpecimen && !allowDevSpecimens) return false;
  return true;
}

function sortByOrder<T extends { displayOrder: number; id: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id));
}

export function getAllTechnologies(
  records: readonly TechnologyRecord[]
): readonly TechnologyRecord[] {
  return sortByOrder(records);
}

/**
 * Pure canonical selector transforming raw `TechnologyRecord[]` into privacy-stripped,
 * deterministically ordered `PublishedTechnology[]` with derived bidirectional project,
 * experience, credential, and peer relationships (Prompt 26 Section 18 & Prompt 27 ready).
 */
export function getPublishedTechnologies(
  input: BuildSkillsDataInput
): readonly PublishedTechnology[] {
  const allowDev = Boolean(input.allowDevSpecimens);
  const seenIds = new Set<string>();

  const eligible = sortByOrder(
    input.technologies.filter((t) => {
      if (!isEligible(t, allowDev)) return false;
      if (seenIds.has(t.id)) return false;
      if (!(t.primaryCategoryId in SKILL_CATEGORY_MAP)) return false;
      seenIds.add(t.id);
      return Boolean(t.name.trim() && t.description.trim());
    })
  );

  const eligibleMap = new Map(eligible.map((t) => [t.id, t]));

  return eligible.map((tech) => {
    const validCategories = [...new Set(tech.categoryIds)].filter(
      (catId): catId is SkillCategoryId => catId in SKILL_CATEGORY_MAP
    );
    if (!validCategories.includes(tech.primaryCategoryId)) {
      validCategories.unshift(tech.primaryCategoryId);
    }

    // Derive related projects canonically from BOTH project.technologyUses AND explicit verified links
    const relatedProjectMap = new Map<string, TechnologyRelatedProject>();
    for (const derived of input.projectUsesByTechId?.get(tech.id) ?? []) {
      relatedProjectMap.set(derived.id, derived);
    }
    for (const pid of tech.relatedProjectIds ?? []) {
      if (relatedProjectMap.has(pid)) continue;
      const found = input.projectMap.get(pid);
      if (found) relatedProjectMap.set(found.id, found);
    }

    // Derive related experiences from BOTH role.technologyIds AND explicit verified links
    const relatedExperienceMap = new Map<string, TechnologyRelatedExperience>();
    for (const derived of input.experienceUsesByTechId?.get(tech.id) ?? []) {
      relatedExperienceMap.set(derived.id, derived);
    }
    for (const eid of tech.relatedExperienceIds ?? []) {
      if (relatedExperienceMap.has(eid)) continue;
      const found = input.experienceMap.get(eid);
      if (found) relatedExperienceMap.set(found.id, found);
    }

    // Derive related published credentials
    const relatedCredentials: TechnologyRelatedCredential[] = [];
    const seenCred = new Set<string>();
    for (const cid of tech.relatedCertificationIds ?? []) {
      if (seenCred.has(cid)) continue;
      const found = input.credentialMap.get(cid);
      if (found) {
        seenCred.add(cid);
        relatedCredentials.push(found);
      }
    }

    // Resolve published peer technologies for drawer jump & Prompt 27 relationship graph
    const relatedTechnologies: TechnologyPeerRef[] = [];
    const seenPeer = new Set<string>();
    for (const peerId of tech.relatedTechnologyIds ?? []) {
      if (peerId === tech.id || seenPeer.has(peerId)) continue;
      const peer = eligibleMap.get(peerId);
      if (peer) {
        seenPeer.add(peerId);
        relatedTechnologies.push({
          id: peer.id,
          slug: peer.slug,
          name: peer.name,
          primaryCategoryId: peer.primaryCategoryId,
          relationshipType: tech.relationshipTypes?.[peer.id],
        });
      }
    }

    return {
      id: tech.id,
      slug: tech.slug,
      name: tech.name,
      shortName: tech.shortName,
      description: tech.description,
      categoryIds: validCategories,
      primaryCategoryId: tech.primaryCategoryId,
      primaryCategoryTitle: SKILL_CATEGORY_MAP[tech.primaryCategoryId].title,
      categoryTitles: validCategories.map((id) => SKILL_CATEGORY_MAP[id].title),
      icon: tech.icon,
      brandColor: tech.brandColor,
      officialUrl: isSafeTechnologyUrl(tech.officialUrl) ? tech.officialUrl : null,
      documentationUrl: isSafeTechnologyUrl(tech.documentationUrl)
        ? (tech.documentationUrl ?? null)
        : null,
      aliases: (tech.aliases ?? []).map((a) => a.trim()).filter(Boolean),
      usageStatus: tech.usageStatus,
      usageLabel: TECHNOLOGY_USAGE_LABELS[tech.usageStatus],
      experienceContext: tech.experienceContext,
      featured: tech.featured,
      displayOrder: tech.displayOrder,
      relatedProjects: [...relatedProjectMap.values()],
      relatedExperiences: [...relatedExperienceMap.values()],
      relatedCredentials,
      relatedTechnologies,
      capabilityIds: [...(tech.capabilityIds ?? [])],
      ...(allowDev && tech.devSpecimen ? { devSpecimen: true } : {}),
    };
  });
}

export function getTechnologyById(
  technologies: readonly PublishedTechnology[],
  id: string
): PublishedTechnology | null {
  return technologies.find((t) => t.id === id) ?? null;
}

export function getTechnologyBySlug(
  technologies: readonly PublishedTechnology[],
  slug: string
): PublishedTechnology | null {
  const norm = slug.trim().toLowerCase();
  return technologies.find((t) => t.slug.toLowerCase() === norm) ?? null;
}

export function getFeaturedTechnologies(
  technologies: readonly PublishedTechnology[],
  limit = skillsConfig.featured.maximumItems
): readonly PublishedTechnology[] {
  return technologies.filter((t) => t.featured && t.usageStatus !== "exploring").slice(0, limit);
}

/**
 * Returns ONLY non-empty canonical categories containing >= 1 published technology,
 * with dynamically computed counts (Prompt 26 Section 11).
 */
export function getTechnologyCategories(
  technologies: readonly PublishedTechnology[]
): readonly PublishedTechnologyCategory[] {
  const counts = getTechnologyCategoryCounts(technologies);
  return SKILL_CATEGORIES.filter((cat) => cat.published && (counts.get(cat.id) ?? 0) > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((cat) => ({
      ...cat,
      count: counts.get(cat.id) ?? 0,
    }));
}

export function getTechnologyCategoryCounts(
  technologies: readonly PublishedTechnology[]
): ReadonlyMap<SkillCategoryId, number> {
  const counts = new Map<SkillCategoryId, number>();
  for (const tech of technologies) {
    const uniqueCats = new Set(tech.categoryIds);
    for (const catId of uniqueCats) {
      counts.set(catId, (counts.get(catId) ?? 0) + 1);
    }
  }
  return counts;
}

export function getTechnologiesByCategory(
  technologies: readonly PublishedTechnology[],
  categoryId: "all" | SkillCategoryId
): readonly PublishedTechnology[] {
  if (categoryId === "all") return technologies;
  return technologies.filter((t) => t.categoryIds.includes(categoryId));
}

export function getTechnologiesByUsageStatus(
  technologies: readonly PublishedTechnology[],
  status: "all" | TechnologyUsageStatus
): readonly PublishedTechnology[] {
  if (status === "all") return technologies;
  return technologies.filter((t) => t.usageStatus === status);
}

export function getTechnologiesByProject(
  technologies: readonly PublishedTechnology[],
  projectIdOrSlug: string
): readonly PublishedTechnology[] {
  return technologies.filter((t) =>
    t.relatedProjects.some((p) => p.id === projectIdOrSlug || p.slug === projectIdOrSlug)
  );
}

export function getProjectsByTechnology(
  technologies: readonly PublishedTechnology[],
  technologyId: string
): readonly TechnologyRelatedProject[] {
  return getTechnologyById(technologies, technologyId)?.relatedProjects ?? [];
}

export function getTechnologiesByExperience(
  technologies: readonly PublishedTechnology[],
  experienceId: string
): readonly PublishedTechnology[] {
  return technologies.filter((t) => t.relatedExperiences.some((e) => e.id === experienceId));
}

export function getRelatedTechnologies(
  technologies: readonly PublishedTechnology[],
  technologyId: string
): readonly PublishedTechnology[] {
  const target = getTechnologyById(technologies, technologyId);
  if (!target) return [];
  const peerIds = new Set(target.relatedTechnologies.map((p) => p.id));
  return technologies.filter((t) => peerIds.has(t.id));
}

/**
 * Local case-insensitive search across public technology fields ONLY:
 * name, shortName, aliases, category titles, and approved description (Prompt 26 Section 30).
 * Never searches private evidence notes or owner-internal fields.
 */
export function searchTechnologies(
  technologies: readonly PublishedTechnology[],
  rawQuery: string
): readonly PublishedTechnology[] {
  const query = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  if (!query) return technologies;

  const terms = query.split(" ").filter(Boolean);

  return technologies.filter((tech) => {
    const searchable = [
      tech.name,
      tech.shortName,
      tech.slug,
      ...tech.aliases,
      ...tech.categoryTitles,
      tech.description,
    ]
      .join(" ")
      .toLowerCase();

    return terms.every((term) => searchable.includes(term));
  });
}

export interface FilterTechnologiesOptions {
  readonly category: "all" | SkillCategoryId;
  readonly query: string;
  readonly usage?: "all" | TechnologyUsageStatus;
}

/**
 * Predictable combined filter: category + search + optional usage status.
 * Selecting "all" never clears an active search query.
 */
export function filterTechnologies(
  technologies: readonly PublishedTechnology[],
  options: FilterTechnologiesOptions
): readonly PublishedTechnology[] {
  const byCategory = getTechnologiesByCategory(technologies, options.category);
  const byUsage = options.usage
    ? getTechnologiesByUsageStatus(byCategory, options.usage)
    : byCategory;
  return searchTechnologies(byUsage, options.query);
}

export function normalizeExplorerCategory(
  raw: string | null | undefined,
  availableCategories: readonly PublishedTechnologyCategory[]
): "all" | SkillCategoryId {
  if (!raw || raw === "all") return "all";
  const match = availableCategories.find((c) => c.slug === raw || c.id === raw);
  return match ? match.id : "all";
}

export function normalizeExplorerView(raw: string | null | undefined): TechnologyExplorerView {
  return raw === "list" ? "list" : "grid";
}

export function normalizeExplorerUsage(
  raw: string | null | undefined,
  technologies: readonly PublishedTechnology[]
): "all" | TechnologyUsageStatus {
  if (!raw || raw === "all") return "all";
  const validStatuses = new Set<TechnologyUsageStatus>(
    technologies.map((t) => t.usageStatus).filter((s) => s !== "unknown")
  );
  return validStatuses.has(raw as TechnologyUsageStatus) ? (raw as TechnologyUsageStatus) : "all";
}

export function buildPublishedCapabilities(
  capabilities: readonly EngineeringCapability[],
  publishedTechnologies: readonly PublishedTechnology[],
  projectMap: ReadonlyMap<string, TechnologyRelatedProject>,
  allowDevSpecimens = false
): readonly PublishedEngineeringCapability[] {
  const techMap = new Map(publishedTechnologies.map((t) => [t.id, t]));
  const seenIds = new Set<string>();

  return sortByOrder(
    capabilities.filter((cap) => {
      if (!isEligible(cap, allowDevSpecimens)) return false;
      if (seenIds.has(cap.id)) return false;
      if (!(cap.category in SKILL_CATEGORY_MAP)) return false;
      seenIds.add(cap.id);
      return Boolean(cap.title.trim() && cap.description.trim());
    })
  ).map((cap, idx) => {
    const resolvedTechs = cap.technologyIds
      .map((id) => techMap.get(id))
      .filter((t): t is PublishedTechnology => Boolean(t))
      .map((t) => ({ id: t.id, name: t.name }));

    const resolvedProjects: TechnologyRelatedProject[] = [];
    const seenProj = new Set<string>();
    for (const pid of cap.relatedProjectIds ?? []) {
      if (seenProj.has(pid)) continue;
      const found = projectMap.get(pid);
      if (found) {
        seenProj.add(pid);
        resolvedProjects.push(found);
      }
    }

    return {
      id: cap.id,
      slug: cap.slug,
      formattedNumber: String(idx + 1).padStart(2, "0"),
      title: cap.title,
      description: cap.description,
      category: cap.category,
      categoryTitle: SKILL_CATEGORY_MAP[cap.category].title,
      technologies: resolvedTechs,
      relatedProjects: resolvedProjects,
      technicalHighlights: [...(cap.technicalHighlights ?? [])],
      approvedEvidenceSummary: cap.approvedEvidenceSummary,
    };
  });
}

export function buildSkillsPageData(input: BuildSkillsDataInput): PublishedSkillsPageData {
  const technologies = getPublishedTechnologies(input);
  const featuredTechnologies = getFeaturedTechnologies(technologies);
  const exploringTechnologies = technologies.filter((t) => t.usageStatus === "exploring");
  const categories = getTechnologyCategories(technologies);
  const capabilities = buildPublishedCapabilities(
    input.capabilities,
    technologies,
    input.projectMap,
    Boolean(input.allowDevSpecimens)
  );

  return {
    technologies,
    featuredTechnologies,
    exploringTechnologies,
    categories,
    capabilities,
    totalPublishedCount: technologies.length,
  };
}
