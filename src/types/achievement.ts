import type { EducationPublicationState } from "./education";
import type { ContentStatus } from "./site";

export type AwardCategory =
  | "professional-award"
  | "academic-award"
  | "hackathon-award"
  | "competition-placement"
  | "scholarship"
  | "recognition"
  | "project-milestone"
  | "participation";

export type CompetitionPlacement = "winner" | "runner-up" | "finalist" | "participant" | "other";

export interface AwardImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  approvedForPublication: boolean;
  devSpecimen?: boolean;
}

export interface AwardRecord {
  id: string;
  slug: string;
  title: string;
  issuerName: string;
  issuerId?: string;
  awardType: AwardCategory;
  /** ISO YYYY-MM or YYYY */
  awardDate: string;
  description?: string;
  recognitionLevel?: string;
  placement?: CompetitionPlacement;
  placementLabel?: string;
  eventName?: string;
  eventWebsite?: string;
  teamName?: string;
  teamContribution?: string;
  relatedProjectIds?: readonly string[];
  relatedExperienceIds?: readonly string[];
  image?: AwardImageAsset | null;
  evidenceUrl?: string;
  /** Strictly internal evidence reference — never exposed publicly */
  evidenceReference?: string;
  displayOrder: number;
  featured: boolean;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  internalNote?: string;
}

export interface PublishedAward {
  id: string;
  slug: string;
  title: string;
  issuerName: string;
  awardType: AwardCategory;
  awardTypeLabel: string;
  awardDate: string;
  year: string;
  dateLabel: string;
  description?: string;
  recognitionLevel?: string;
  placement?: CompetitionPlacement;
  placementLabel?: string;
  eventName?: string;
  eventWebsite?: string;
  teamName?: string;
  teamContribution?: string;
  relatedProjects: readonly { id: string; slug: string; title: string; href: string }[];
  image: AwardImageAsset | null;
  evidenceUrl?: string;
  featured: boolean;
}

export type MilestoneSourceType =
  "education" | "experience" | "project" | "credential" | "award" | "milestone";

export interface ProfessionalMilestone {
  id: string;
  sourceType: MilestoneSourceType;
  sourceId?: string;
  /** ISO YYYY-MM or YYYY */
  date: string;
  title: string;
  description: string;
  displayOrder: number;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  internalNote?: string;
}

export interface PublishedMilestone {
  id: string;
  sourceType: MilestoneSourceType;
  sourceId?: string;
  date: string;
  year: string;
  dateLabel: string;
  title: string;
  description: string;
}

export type LearningStatus = "currently-learning" | "completed-learning" | "exploring";

export interface LearningRecord {
  id: string;
  title: string;
  topicArea: string;
  status: LearningStatus;
  description?: string;
  provider?: string;
  startedDate?: string;
  completedDate?: string;
  displayOrder: number;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  internalNote?: string;
}

export interface PublishedLearningRecord {
  id: string;
  title: string;
  topicArea: string;
  status: LearningStatus;
  statusLabel: string;
  description?: string;
  provider?: string;
}
