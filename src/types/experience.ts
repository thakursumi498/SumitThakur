import type { experienceConfig } from "@/config/experience";
import type { TechnologyId } from "@/config/technologies";
import type { ContentStatus } from "./site";

export type ExperiencePublicationStatus = "draft" | "review" | "approved" | "published";

export interface ExperiencePublication {
  contentStatus: ContentStatus;
  published: boolean;
  /** Optional 4-state editorial workflow gate; when set, must be "published" to render publicly. */
  publicationState?: ExperiencePublicationStatus;
}

export interface ExperienceOrganizationLogo {
  src: string;
  alt: string;
  width: number;
  height: number;
  approved: true;
  /** Strictly for clearly labeled non-production design-system fixtures only. */
  devSpecimen?: boolean;
}

export interface ExperienceOrganization extends ExperiencePublication {
  id: string;
  slug?: string;
  name: string;
  displayName?: string;
  website?: string;
  description?: string;
  industry?: string;
  location?: string;
  brandColor?: string;
  organizationType?: string;
  logo?: ExperienceOrganizationLogo;
  lightLogo?: ExperienceOrganizationLogo;
  darkLogo?: ExperienceOrganizationLogo;
}

export type EmploymentType = keyof typeof experienceConfig.employmentTypes;

export type ExperiencePeriod = {
  startDate: string;
  datePrecision: "month" | "year";
} & ({ isCurrent: true; endDate?: never } | { isCurrent: false; endDate: string });

export interface ExperienceResponsibility extends ExperiencePublication {
  text: string;
}

export interface ExperienceContribution extends ExperiencePublication {
  id?: string;
  title: string;
  summary: string;
  technicalContext?: string;
  verifiedOutcome?: string;
  technologyIds?: readonly TechnologyId[];
  relatedProjectIds?: readonly string[];
}

export interface ExperienceAchievement extends ExperienceResponsibility {
  // Opaque pointer only. Neither it nor supporting documents belong in rendered output.
  evidenceId: string;
  measurement?: {
    metric: string;
    unit: string;
    baseline: number;
    result: number;
    period: string;
    approved: true;
  };
}

export interface ExperienceExternalLink extends ExperiencePublication {
  label: string;
  href: string;
}

export interface ProfessionalExperience extends ExperiencePublication {
  id: string;
  slug: string;
  organizationId: string;
  roleTitle: string;
  period: ExperiencePeriod;
  employmentType?: EmploymentType;
  location?: string;
  workArrangement?: keyof typeof experienceConfig.arrangements;
  teamName?: string;
  department?: string;
  industry?: string;
  roleLevel?: string;
  organizationDescription?: string;
  roleDescription?: string;
  summary?: string;
  responsibilities?: readonly ExperienceResponsibility[];
  contributions?: readonly ExperienceContribution[];
  achievements?: readonly ExperienceAchievement[];
  technologyIds?: readonly TechnologyId[];
  relatedProjectIds?: readonly string[];
  approvedExternalLinks?: readonly ExperienceExternalLink[];
  displayOrder?: number;
  featured?: boolean;
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  items: readonly string[];
  contentStatus: ContentStatus;
}

export interface ServiceOffering {
  id: string;
  index: string;
  title: string;
  summary: string;
  deliverables: readonly string[];
  idealFor: readonly string[];
  contentStatus: ContentStatus;
}
