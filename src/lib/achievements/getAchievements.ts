import {
  AWARD_CATEGORY_LABELS,
  COMPETITION_PLACEMENT_LABELS,
  LEARNING_STATUS_LABELS,
} from "@/config/credentials";
import { parseEmploymentDate } from "@/lib/experience/dates";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type {
  PublishedAward,
  PublishedLearningRecord,
  PublishedMilestone,
} from "@/types/achievement";
import {
  isAchievementItemPublic,
  validateAchievements,
  type AchievementsRegistry,
} from "./validateAchievement";

export function getPublishedAwards(
  registry: Pick<AchievementsRegistry, "awards">,
  assetExists?: (src: string) => boolean
): readonly PublishedAward[] {
  const errors = validateAchievements({ awards: registry.awards, milestones: [], learning: [] });
  if (errors.length > 0) {
    throw new Error(`Invalid awards registry:\n${errors.join("\n")}`);
  }

  const projectMap = new Map(getPublishedProjects().map((p) => [p.id, p]));

  return [...registry.awards]
    .filter(isAchievementItemPublic)
    .sort((a, b) => {
      if (a.awardDate !== b.awardDate) return a.awardDate > b.awardDate ? -1 : 1;
      if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
      return a.id.localeCompare(b.id);
    })
    .map((award): PublishedAward => {
      const parsed = parseEmploymentDate(award.awardDate)!;
      const imageValid =
        award.image &&
        award.image.approvedForPublication &&
        (award.image.devSpecimen || !assetExists || assetExists(award.image.src))
          ? award.image
          : null;

      const relatedProjects = (award.relatedProjectIds ?? [])
        .map((pid) => projectMap.get(pid))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          href: getProjectCaseStudyHref(p),
        }));

      return {
        id: award.id,
        slug: award.slug,
        title: award.title,
        issuerName: award.issuerName,
        awardType: award.awardType,
        awardTypeLabel: AWARD_CATEGORY_LABELS[award.awardType],
        awardDate: award.awardDate,
        year: String(parsed.year),
        dateLabel: parsed.label,
        ...(award.description ? { description: award.description } : {}),
        ...(award.recognitionLevel ? { recognitionLevel: award.recognitionLevel } : {}),
        ...(award.placement ? { placement: award.placement } : {}),
        ...(award.placementLabel
          ? { placementLabel: award.placementLabel }
          : award.placement
            ? { placementLabel: COMPETITION_PLACEMENT_LABELS[award.placement] }
            : {}),
        ...(award.eventName ? { eventName: award.eventName } : {}),
        ...(award.eventWebsite ? { eventWebsite: award.eventWebsite } : {}),
        ...(award.teamName ? { teamName: award.teamName } : {}),
        ...(award.teamContribution ? { teamContribution: award.teamContribution } : {}),
        relatedProjects,
        image: imageValid,
        ...(award.evidenceUrl ? { evidenceUrl: award.evidenceUrl } : {}),
        featured: award.featured,
      };
    });
}

export function getFeaturedAwards(awards: readonly PublishedAward[]): readonly PublishedAward[] {
  const featured = awards.filter((a) => a.featured);
  return featured.length > 0 ? featured : awards;
}

export function getPublishedMilestones(
  registry: Pick<AchievementsRegistry, "milestones" | "awards">,
  validSourceIds?: {
    educationIds?: ReadonlySet<string>;
    experienceIds?: ReadonlySet<string>;
    credentialIds?: ReadonlySet<string>;
  }
): readonly PublishedMilestone[] {
  const errors = validateAchievements(
    { awards: registry.awards, milestones: registry.milestones, learning: [] },
    validSourceIds
  );
  if (errors.length > 0) {
    throw new Error(`Invalid milestones registry:\n${errors.join("\n")}`);
  }

  return [...registry.milestones]
    .filter(isAchievementItemPublic)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date > b.date ? -1 : 1;
      if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
      return a.id.localeCompare(b.id);
    })
    .map((ms): PublishedMilestone => {
      const parsed = parseEmploymentDate(ms.date)!;
      return {
        id: ms.id,
        sourceType: ms.sourceType,
        ...(ms.sourceId ? { sourceId: ms.sourceId } : {}),
        date: ms.date,
        year: String(parsed.year),
        dateLabel: parsed.label,
        title: ms.title,
        description: ms.description,
      };
    });
}

export function getPublishedLearningRecords(
  registry: Pick<AchievementsRegistry, "learning">
): readonly PublishedLearningRecord[] {
  const errors = validateAchievements({ awards: [], milestones: [], learning: registry.learning });
  if (errors.length > 0) {
    throw new Error(`Invalid learning registry:\n${errors.join("\n")}`);
  }

  return [...registry.learning]
    .filter(isAchievementItemPublic)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
    .map((item) => ({
      id: item.id,
      title: item.title,
      topicArea: item.topicArea,
      status: item.status,
      statusLabel: LEARNING_STATUS_LABELS[item.status],
      ...(item.description ? { description: item.description } : {}),
      ...(item.provider ? { provider: item.provider } : {}),
    }));
}
