import {
  AWARD_CATEGORY_LABELS,
  COMPETITION_PLACEMENT_LABELS,
  LEARNING_STATUS_LABELS,
} from "@/config/credentials";
import { parseEmploymentDate } from "@/lib/experience/dates";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { isSafeExternalUrl } from "@/lib/projects/validateProject";
import type { AwardRecord, LearningRecord, ProfessionalMilestone } from "@/types/achievement";

export interface AchievementsRegistry {
  awards: readonly AwardRecord[];
  milestones: readonly ProfessionalMilestone[];
  learning: readonly LearningRecord[];
}

const VALID_STATES = new Set(["draft", "review", "approved", "published"]);
const VALID_MILESTONE_SOURCES = new Set([
  "education",
  "experience",
  "project",
  "credential",
  "award",
  "milestone",
]);
const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isText = (value?: string | null) => typeof value === "string" && value.trim().length > 0;

export function isAchievementItemPublic(item: {
  contentStatus: string;
  publicationState: string;
  published: boolean;
  approvedForPublication: boolean;
}): boolean {
  return (
    item.contentStatus === "verified" &&
    item.publicationState === "published" &&
    item.published === true &&
    item.approvedForPublication === true
  );
}

export function validateAchievements(
  registry: AchievementsRegistry,
  validSourceIds?: {
    educationIds?: ReadonlySet<string>;
    experienceIds?: ReadonlySet<string>;
    credentialIds?: ReadonlySet<string>;
  }
): string[] {
  const errors: string[] = [];
  const projectIds = new Set(
    getPublishedProjects()
      .filter((p) => p.caseStudyStatus !== "draft")
      .map((p) => p.id)
  );
  const awardIds = new Set<string>();
  const awardSlugs = new Set<string>();
  const milestoneIds = new Set<string>();
  const learningIds = new Set<string>();

  for (const award of registry.awards) {
    const issue = (msg: string) => errors.push(`award:${award.id}: ${msg}`);
    if (!isSlug(award.id) || awardIds.has(award.id)) issue("invalid or duplicate award ID");
    if (!isSlug(award.slug) || awardSlugs.has(award.slug)) issue("invalid or duplicate award slug");
    awardIds.add(award.id);
    awardSlugs.add(award.slug);

    if (!VALID_STATES.has(award.publicationState)) issue("invalid publicationState");
    if (award.published && !isAchievementItemPublic(award)) {
      issue("published award must be verified, approved, and state=published");
    }
    if (!isAchievementItemPublic(award)) continue;

    if (!isText(award.title)) issue("award title required");
    if (!isText(award.issuerName)) issue("award issuerName required");
    if (!Object.hasOwn(AWARD_CATEGORY_LABELS, award.awardType)) issue("invalid awardType");
    if (!parseEmploymentDate(award.awardDate)) issue("valid awardDate (YYYY or YYYY-MM) required");
    if (award.placement && !Object.hasOwn(COMPETITION_PLACEMENT_LABELS, award.placement)) {
      issue("invalid competition placement");
    }
    if (
      award.evidenceUrl !== undefined &&
      (!award.evidenceUrl.startsWith("https://") || !isSafeExternalUrl(award.evidenceUrl))
    ) {
      issue("unsafe or non-HTTPS evidenceUrl");
    }
    if (
      award.eventWebsite !== undefined &&
      (!award.eventWebsite.startsWith("https://") || !isSafeExternalUrl(award.eventWebsite))
    ) {
      issue("unsafe or non-HTTPS eventWebsite");
    }
    for (const pid of award.relatedProjectIds ?? []) {
      if (!projectIds.has(pid)) issue(`unknown or unpublished relatedProjectId ${pid}`);
    }
    if (award.image) {
      const validSrc = award.image.devSpecimen
        ? award.image.src.startsWith("data:image/svg+xml")
        : new RegExp(
            `^/images/awards/${isSlug(award.slug) ? award.slug : ""}/[a-z0-9-]+[.](webp|png|jpg|jpeg)$`
          ).test(award.image.src);
      if (
        !award.image.approvedForPublication ||
        !isText(award.image.alt) ||
        !Number.isInteger(award.image.width) ||
        !Number.isInteger(award.image.height) ||
        award.image.width < 1 ||
        award.image.height < 1 ||
        !validSrc
      ) {
        issue("invalid award image metadata or path");
      }
    }
  }

  for (const ms of registry.milestones) {
    const issue = (msg: string) => errors.push(`milestone:${ms.id}: ${msg}`);
    if (!isSlug(ms.id) || milestoneIds.has(ms.id)) issue("invalid or duplicate milestone ID");
    milestoneIds.add(ms.id);

    if (!VALID_STATES.has(ms.publicationState)) issue("invalid publicationState");
    if (ms.published && !isAchievementItemPublic(ms)) {
      issue("published milestone must be verified, approved, and state=published");
    }
    if (!isAchievementItemPublic(ms)) continue;

    if (!VALID_MILESTONE_SOURCES.has(ms.sourceType)) issue("invalid sourceType");
    if (!parseEmploymentDate(ms.date)) issue("valid milestone date (YYYY or YYYY-MM) required");
    if (!isText(ms.title) || !isText(ms.description)) issue("title and description required");

    if (ms.sourceId) {
      if (ms.sourceType === "project" && !projectIds.has(ms.sourceId)) {
        issue(`unknown project sourceId ${ms.sourceId}`);
      }
      if (ms.sourceType === "award" && !awardIds.has(ms.sourceId)) {
        issue(`unknown award sourceId ${ms.sourceId}`);
      }
      if (
        ms.sourceType === "education" &&
        validSourceIds?.educationIds &&
        !validSourceIds.educationIds.has(ms.sourceId)
      ) {
        issue(`unknown education sourceId ${ms.sourceId}`);
      }
      if (
        ms.sourceType === "experience" &&
        validSourceIds?.experienceIds &&
        !validSourceIds.experienceIds.has(ms.sourceId)
      ) {
        issue(`unknown experience sourceId ${ms.sourceId}`);
      }
      if (
        ms.sourceType === "credential" &&
        validSourceIds?.credentialIds &&
        !validSourceIds.credentialIds.has(ms.sourceId)
      ) {
        issue(`unknown credential sourceId ${ms.sourceId}`);
      }
    }
  }

  for (const item of registry.learning) {
    const issue = (msg: string) => errors.push(`learning:${item.id}: ${msg}`);
    if (!isSlug(item.id) || learningIds.has(item.id)) issue("invalid or duplicate learning ID");
    learningIds.add(item.id);

    if (!VALID_STATES.has(item.publicationState)) issue("invalid publicationState");
    if (item.published && !isAchievementItemPublic(item)) {
      issue("published learning record must be verified, approved, and state=published");
    }
    if (!isAchievementItemPublic(item)) continue;

    if (!isText(item.title) || !isText(item.topicArea)) issue("title and topicArea required");
    if (!Object.hasOwn(LEARNING_STATUS_LABELS, item.status)) issue("invalid learning status");
  }

  return errors;
}
