import { TECHNOLOGIES } from "@/config/technologies";
import type {
  CollaborationPrincipleRecord,
  EngineeringPrincipleRecord,
  ProcessActivity,
  ProcessDeliverable,
  ProcessProjectEvidenceRecord,
  ProcessStageRecord,
  ProcessVisual,
  PublishedCollaborationPrinciple,
  PublishedEngineeringPrinciple,
  PublishedProcessPageData,
  PublishedProcessProjectEvidence,
  PublishedProcessStage,
  PublishedServiceProcessVariation,
  ServiceProcessVariationRecord,
} from "@/types/process";
import type {
  PublishedServiceCapability,
  PublishedServiceProject,
  PublishedServiceTechnology,
  ServiceCapabilitySource,
} from "@/types/service";
import type { PublishedTechnology, TechnologyRelatedProject } from "@/types/technology";
import { isSafeProcessMediaSrc } from "./validation";

export interface ProcessSelectorOptions {
  readonly allowDevSpecimens?: boolean;
}

export function buildProcessStageAnchorId(slug: string): string {
  return `process-${slug}`;
}

export function clampProcessProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function isStagePublishable(
  record: { readonly publicationStatus: string; readonly devSpecimen?: boolean },
  options?: ProcessSelectorOptions
): boolean {
  if (record.publicationStatus !== "published") return false;
  if (record.devSpecimen && !options?.allowDevSpecimens) return false;
  return true;
}

function sortByOrder<T extends { readonly displayOrder: number; readonly id: string }>(
  items: readonly T[]
): T[] {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id));
}

/** 1. getAllProcessStages */
export function getAllProcessStages(
  stages: readonly ProcessStageRecord[]
): readonly ProcessStageRecord[] {
  return sortByOrder(stages);
}

/** 2. getPublishedProcessStages */
export function getPublishedProcessStages(
  stages: readonly ProcessStageRecord[],
  options?: ProcessSelectorOptions
): readonly ProcessStageRecord[] {
  return sortByOrder(stages.filter((s) => isStagePublishable(s, options)));
}

/** 3. getProcessStageById */
export function getProcessStageById(
  stages: readonly ProcessStageRecord[],
  id: string,
  options?: ProcessSelectorOptions
): ProcessStageRecord | undefined {
  return getPublishedProcessStages(stages, options).find((s) => s.id === id);
}

/** 4. getProcessStageBySlug */
export function getProcessStageBySlug(
  stages: readonly ProcessStageRecord[],
  slug: string,
  options?: ProcessSelectorOptions
): ProcessStageRecord | undefined {
  const normalized = slug.trim().toLowerCase();
  return getPublishedProcessStages(stages, options).find((s) => s.slug === normalized);
}

/** 5. getProcessStagesForService */
export function getProcessStagesForService(
  stages: readonly ProcessStageRecord[],
  serviceId: string,
  variations: readonly ServiceProcessVariationRecord[] = [],
  options?: ProcessSelectorOptions
): readonly ProcessStageRecord[] {
  const published = getPublishedProcessStages(stages, options);
  const variation = variations.find(
    (v) => v.serviceId === serviceId && isStagePublishable(v, options)
  );
  if (variation) {
    let filtered = published;
    if (variation.includedStageIds && variation.includedStageIds.length > 0) {
      const includeSet = new Set(variation.includedStageIds);
      filtered = filtered.filter((s) => includeSet.has(s.id));
    }
    if (variation.excludedStageIds && variation.excludedStageIds.length > 0) {
      const excludeSet = new Set(variation.excludedStageIds);
      filtered = filtered.filter((s) => !excludeSet.has(s.id));
    }
    return filtered;
  }
  return published.filter((s) => s.relatedServiceIds?.includes(serviceId));
}

/** 6. getStageActivities */
export function getStageActivities(stage: ProcessStageRecord): readonly ProcessActivity[] {
  return sortByOrder(stage.activities ?? []);
}

/** 7. getStageDeliverables */
export function getStageDeliverables(stage: ProcessStageRecord): readonly ProcessDeliverable[] {
  return sortByOrder(stage.potentialDeliverables ?? []);
}

/** 8. getStageCapabilities */
export function getStageCapabilities(
  stage: ProcessStageRecord,
  publishedCapabilities?: ReadonlyMap<string, ServiceCapabilitySource>
): readonly PublishedServiceCapability[] {
  if (!publishedCapabilities || !stage.relatedCapabilityIds?.length) return [];
  const out: PublishedServiceCapability[] = [];
  for (const cid of stage.relatedCapabilityIds) {
    const cap = publishedCapabilities.get(cid);
    if (cap) out.push({ id: cap.id, title: cap.title, description: cap.description });
  }
  return out;
}

/** 9. getStageTechnologies */
export function getStageTechnologies(
  stage: ProcessStageRecord,
  publishedTechnologies?: ReadonlyMap<string, PublishedTechnology>,
  allowCanonicalFallback = false
): readonly PublishedServiceTechnology[] {
  if (!stage.relatedTechnologyIds?.length) return [];
  const out: PublishedServiceTechnology[] = [];
  for (const tid of stage.relatedTechnologyIds) {
    const pub = publishedTechnologies?.get(tid);
    if (pub) {
      out.push({
        id: pub.id,
        slug: pub.slug,
        name: pub.name,
        shortName: pub.shortName,
        brandColor: pub.brandColor,
        icon: pub.icon,
      });
      continue;
    }
    if (allowCanonicalFallback) {
      const canon = TECHNOLOGIES[tid as keyof typeof TECHNOLOGIES];
      if (canon) {
        out.push({
          id: canon.id,
          slug: canon.slug,
          name: canon.name,
          shortName: canon.shortName,
          brandColor: canon.brandColor,
          icon: canon.icon,
        });
      }
    }
  }
  return out;
}

/** 10. getStageProjects */
export function getStageProjects(
  stage: ProcessStageRecord,
  publishedProjects?: ReadonlyMap<string, TechnologyRelatedProject>
): readonly PublishedServiceProject[] {
  if (!publishedProjects || !stage.relatedProjectIds?.length) return [];
  const out: PublishedServiceProject[] = [];
  for (const pid of stage.relatedProjectIds) {
    const proj = publishedProjects.get(pid);
    if (proj) out.push(proj);
  }
  return out;
}

/** 11. getNextProcessStage */
export function getNextProcessStage(
  stages: readonly ProcessStageRecord[],
  currentStageId: string,
  options?: ProcessSelectorOptions
): ProcessStageRecord | null {
  const published = getPublishedProcessStages(stages, options);
  const idx = published.findIndex((s) => s.id === currentStageId);
  if (idx < 0 || idx + 1 >= published.length) return null;
  return published[idx + 1] ?? null;
}

/** 12. getPreviousProcessStage */
export function getPreviousProcessStage(
  stages: readonly ProcessStageRecord[],
  currentStageId: string,
  options?: ProcessSelectorOptions
): ProcessStageRecord | null {
  const published = getPublishedProcessStages(stages, options);
  const idx = published.findIndex((s) => s.id === currentStageId);
  if (idx <= 0) return null;
  return published[idx - 1] ?? null;
}

/**
 * Resolves a safe public visual for a stage; falls back cleanly to a typography visual
 * when an image/video is unapproved, unsafe, or fails disk check (zero broken assets).
 */
export function resolveStageVisual(
  stage: ProcessStageRecord,
  options?: {
    readonly allowDevSpecimens?: boolean;
    readonly mediaExistsCheck?: (src: string) => boolean;
  }
): ProcessVisual {
  const fallback: ProcessVisual = {
    id: `${stage.id}-typography-fallback`,
    type: "typography",
    eyebrow: stage.eyebrow ?? "Workflow stage",
    statement: stage.title,
    supportingLabel: stage.summary,
    accessibleSummary: `${stage.title}: ${stage.summary}`,
    isIllustrative: true,
    publicationStatus: "published",
  };

  const visual = stage.visual;
  if (!visual || !isStagePublishable(visual, options)) {
    return fallback;
  }

  if (visual.type === "approved-image") {
    const allowData = Boolean(options?.allowDevSpecimens || visual.devSpecimen);
    if (!isSafeProcessMediaSrc(visual.src, "image", allowData)) return fallback;
    if (
      !visual.src.startsWith("data:") &&
      options?.mediaExistsCheck &&
      !options.mediaExistsCheck(visual.src)
    ) {
      return fallback;
    }
  }

  if (visual.type === "approved-video") {
    if (!isSafeProcessMediaSrc(visual.src, "video", false)) return fallback;
    if (options?.mediaExistsCheck && !options.mediaExistsCheck(visual.src)) return fallback;
  }

  return visual;
}

/**
 * Pure deterministic active-chapter resolver for forward/reverse/rapid scroll & short/tall chapters.
 */
export function resolveActiveProcessStageIndex(
  chapterTops: readonly number[],
  scrollY: number,
  viewportHeight: number,
  activationRatio = 0.42,
  isAtSectionEnd = false
): number {
  if (chapterTops.length === 0) return 0;
  if (isAtSectionEnd) return chapterTops.length - 1;

  const horizon = scrollY + viewportHeight * clampProcessProgress(activationRatio);
  let activeIndex = 0;
  for (let i = 0; i < chapterTops.length; i++) {
    if (chapterTops[i]! <= horizon + 1) {
      activeIndex = i;
    } else {
      break;
    }
  }
  return activeIndex;
}

/**
 * Applies a published service-specific process variation cleanly on the client without mutating base stages.
 */
export function applyServiceProcessContext(
  stages: readonly PublishedProcessStage[],
  variations: readonly PublishedServiceProcessVariation[],
  selectedServiceId: string | null
): {
  readonly stages: readonly PublishedProcessStage[];
  readonly activeVariation: PublishedServiceProcessVariation | null;
} {
  if (!selectedServiceId) return { stages, activeVariation: null };
  const variation = variations.find((v) => v.serviceId === selectedServiceId) ?? null;
  if (!variation) return { stages, activeVariation: null };

  let filtered = stages;
  if (variation.includedStageIds && variation.includedStageIds.length > 0) {
    const includeSet = new Set(variation.includedStageIds);
    filtered = filtered.filter((s) => includeSet.has(s.id));
  }
  if (variation.excludedStageIds && variation.excludedStageIds.length > 0) {
    const excludeSet = new Set(variation.excludedStageIds);
    filtered = filtered.filter((s) => !excludeSet.has(s.id));
  }

  const overridden = filtered.map((stage, idx): PublishedProcessStage => {
    const override = variation.stageOverrides?.[stage.id];
    const formattedNumber = String(idx + 1).padStart(2, "0");
    if (!override) return { ...stage, formattedNumber };

    const activities = override.extraActivities
      ? sortByOrder([...stage.activities, ...override.extraActivities])
      : stage.activities;
    const potentialDeliverables = override.extraDeliverables
      ? sortByOrder([...stage.potentialDeliverables, ...override.extraDeliverables])
      : stage.potentialDeliverables;

    return {
      ...stage,
      formattedNumber,
      summary: override.summary ?? stage.summary,
      description: override.description ?? stage.description,
      collaborationNotes: override.collaborationNotes ?? stage.collaborationNotes,
      activities,
      potentialDeliverables,
    };
  });

  return { stages: overridden, activeVariation: variation };
}

export interface BuildProcessPageDataInput {
  readonly stages: readonly ProcessStageRecord[];
  readonly variations?: readonly ServiceProcessVariationRecord[];
  readonly engineeringPrinciples?: readonly EngineeringPrincipleRecord[];
  readonly collaborationPrinciples?: readonly CollaborationPrincipleRecord[];
  readonly projectEvidence?: readonly ProcessProjectEvidenceRecord[];
  readonly publishedServiceIds?: ReadonlySet<string>;
  readonly publishedCapabilities?: ReadonlyMap<string, ServiceCapabilitySource>;
  readonly publishedTechnologies?: ReadonlyMap<string, PublishedTechnology>;
  readonly publishedProjects?: ReadonlyMap<string, TechnologyRelatedProject>;
  readonly mediaExistsCheck?: (src: string) => boolean;
  readonly allowDevSpecimens?: boolean;
}

/**
 * Pure canonical builder producing strictly public serializable `PublishedProcessPageData`.
 */
export function buildProcessPageData(input: BuildProcessPageDataInput): PublishedProcessPageData {
  const opts: ProcessSelectorOptions = { allowDevSpecimens: input.allowDevSpecimens };
  const publishedStagesRaw = getPublishedProcessStages(input.stages, opts);
  const publishedStageIdSet = new Set(publishedStagesRaw.map((s) => s.id));

  const stages: PublishedProcessStage[] = publishedStagesRaw.map((stage, idx) => ({
    id: stage.id,
    slug: stage.slug,
    anchorId: buildProcessStageAnchorId(stage.slug),
    formattedNumber: String(idx + 1).padStart(2, "0"),
    title: stage.title,
    shortTitle: stage.shortTitle,
    summary: stage.summary,
    description: stage.description,
    displayOrder: stage.displayOrder,
    eyebrow: stage.eyebrow,
    objective: stage.objective,
    activities: getStageActivities(stage),
    potentialDeliverables: getStageDeliverables(stage),
    collaborationNotes: stage.collaborationNotes,
    decisionPoints: stage.decisionPoints ?? [],
    completionIndicators: stage.completionIndicators ?? [],
    relatedServiceIds: (stage.relatedServiceIds ?? []).filter(
      (sid) => !input.publishedServiceIds || input.publishedServiceIds.has(sid)
    ),
    capabilities: getStageCapabilities(stage, input.publishedCapabilities),
    technologies: getStageTechnologies(
      stage,
      input.publishedTechnologies,
      Boolean(input.allowDevSpecimens)
    ),
    relatedProjects: getStageProjects(stage, input.publishedProjects),
    visual: resolveStageVisual(stage, {
      allowDevSpecimens: input.allowDevSpecimens,
      mediaExistsCheck: input.mediaExistsCheck,
    }),
    visualTheme: stage.visualTheme ?? "dark",
    nextStageIds: (stage.nextStageIds ?? []).filter((id) => publishedStageIdSet.has(id)),
  }));

  const variations: PublishedServiceProcessVariation[] = (input.variations ?? [])
    .filter(
      (v) =>
        isStagePublishable(v, opts) &&
        (!input.publishedServiceIds || input.publishedServiceIds.has(v.serviceId))
    )
    .map((v) => ({
      id: v.id,
      serviceId: v.serviceId,
      serviceLabel: v.serviceLabel,
      summary: v.summary,
      includedStageIds: v.includedStageIds,
      excludedStageIds: v.excludedStageIds,
      stageOverrides: v.stageOverrides,
    }));

  const engineeringPrinciples: PublishedEngineeringPrinciple[] = sortByOrder(
    (input.engineeringPrinciples ?? []).filter((p) => isStagePublishable(p, opts))
  ).map((p, idx) => ({
    id: p.id,
    formattedNumber: String(idx + 1).padStart(2, "0"),
    title: p.title,
    description: p.description,
    displayOrder: p.displayOrder,
    relatedProjects: (p.relatedProjectIds ?? [])
      .map((pid) => input.publishedProjects?.get(pid))
      .filter((proj): proj is TechnologyRelatedProject => Boolean(proj)),
  }));

  const collaborationPrinciples: PublishedCollaborationPrinciple[] = sortByOrder(
    (input.collaborationPrinciples ?? []).filter((p) => isStagePublishable(p, opts))
  ).map((p, idx) => ({
    id: p.id,
    formattedNumber: String(idx + 1).padStart(2, "0"),
    title: p.title,
    description: p.description,
    displayOrder: p.displayOrder,
  }));

  const projectEvidence: PublishedProcessProjectEvidence[] = sortByOrder(
    (input.projectEvidence ?? []).filter((e) => isStagePublishable(e, opts))
  )
    .map((e): PublishedProcessProjectEvidence | null => {
      const project = input.publishedProjects?.get(e.projectId);
      if (!project) return null;
      return {
        id: e.id,
        stageId: e.stageId,
        stageLabel: e.stageLabel,
        explanation: e.explanation,
        project,
      };
    })
    .filter((item): item is PublishedProcessProjectEvidence => item !== null);

  const hasPublishedContent =
    stages.length > 0 || engineeringPrinciples.length > 0 || collaborationPrinciples.length > 0;

  return {
    stages,
    variations,
    engineeringPrinciples,
    collaborationPrinciples,
    projectEvidence,
    hasPublishedContent,
    totalPublishedStages: stages.length,
  };
}
