import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { awardRecords, learningRecords, professionalMilestones } from "@/data/achievements";
import { professionalCredentials } from "@/data/credentials";
import { educationRecords } from "@/data/education";
import { experiences } from "@/data/experience";
import type {
  PublishedAward,
  PublishedLearningRecord,
  PublishedMilestone,
} from "@/types/achievement";
import {
  getPublishedAwards as selectPublishedAwards,
  getPublishedLearningRecords as selectPublishedLearning,
  getPublishedMilestones as selectPublishedMilestones,
} from "./getAchievements";

function publicAssetExists(src: string): boolean {
  if (!src.startsWith("/") || src.includes("..")) return false;
  return Boolean(statSync(join(process.cwd(), "public", src), { throwIfNoEntry: false })?.isFile());
}

export function getPublishedAwards(): readonly PublishedAward[] {
  return selectPublishedAwards({ awards: awardRecords }, publicAssetExists).map((award) => ({
    ...award,
    image: award.image?.devSpecimen ? null : award.image,
  }));
}

export function getPublishedMilestones(): readonly PublishedMilestone[] {
  return selectPublishedMilestones(
    { awards: awardRecords, milestones: professionalMilestones },
    {
      educationIds: new Set(educationRecords.map((r) => r.id)),
      experienceIds: new Set(experiences.map((r) => r.id)),
      credentialIds: new Set(professionalCredentials.map((r) => r.id)),
    }
  );
}

export function getPublishedLearningRecords(): readonly PublishedLearningRecord[] {
  return selectPublishedLearning({ learning: learningRecords });
}
