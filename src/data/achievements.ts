import "server-only";
import type { AwardRecord, LearningRecord, ProfessionalMilestone } from "@/types/achievement";

/**
 * Server-only Canonical Awards, Milestones & Continuous Learning Registries (Prompt 24 Sections 63–75).
 *
 * Zero fabricated awards, hackathon placements, rankings, or milestones.
 * Populate strictly after owner confirmation in docs/AWARDS_AND_ACHIEVEMENTS.md.
 */
export const awardRecords: readonly AwardRecord[] = [];
export const professionalMilestones: readonly ProfessionalMilestone[] = [];
export const learningRecords: readonly LearningRecord[] = [];
