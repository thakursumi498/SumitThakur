import type { ContentStatus } from "./site";

export type EducationPublicationState = "draft" | "review" | "approved" | "published";

export type AcademicInstitutionType =
  "university" | "college" | "school" | "technical-institute" | "training-institution" | "other";

export type AcademicQualificationType =
  "school" | "diploma" | "bachelors" | "masters" | "doctoral" | "professional" | "other";

export type AcademicStatus = "completed" | "in-progress" | "paused" | "withdrawn" | "unknown";

export type AcademicGradeFormat = "cgpa" | "gpa" | "percentage" | "classification" | "grade";

export interface AcademicLogoAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  approvedForPublication: boolean;
  /** Strictly for clearly labeled non-production design-system fixtures only */
  devSpecimen?: boolean;
}

export interface AcademicInstitution {
  id: string;
  slug: string;
  name: string;
  displayName?: string;
  institutionType: AcademicInstitutionType;
  website?: string;
  logo?: AcademicLogoAsset | null;
  location?: string;
  description?: string;
  brandColor?: string;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  internalNote?: string;
}

export interface AcademicGrade {
  value: string;
  scale?: string;
  format: AcademicGradeFormat;
  label?: string;
  approvedForPublication: boolean;
}

export interface AcademicAchievement {
  id: string;
  title: string;
  issuer?: string;
  date?: string;
  description?: string;
  /** Strictly internal evidence pointer — stripped from all public payloads */
  evidenceReference?: string;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
}

export interface AcademicExternalLink {
  label: string;
  href: string;
  approvedForPublication: boolean;
}

export interface EducationRecord {
  id: string;
  slug: string;
  institutionId: string;
  qualification: string;
  qualificationType: AcademicQualificationType;
  fieldOfStudy: string;
  specialization?: string;
  department?: string;
  campus?: string;
  educationMode?: string;
  /** ISO YYYY or YYYY-MM when verified; omitted when start date is unconfirmed */
  startDate?: string;
  /** ISO YYYY or YYYY-MM when verified */
  endDate?: string;
  /** Confirmed expected graduation year/month (only when explicitly verified) */
  expectedGraduation?: string;
  /** Verified batch display label (e.g. "Batch of 2027") when exact start date is unverified */
  batchLabel?: string;
  datePrecision: "month" | "year" | "batch";
  status: AcademicStatus;
  location?: string;
  description?: string;
  grade?: AcademicGrade | null;
  academicHighlights?: readonly string[];
  relevantCoursework?: readonly string[];
  academicAchievements?: readonly AcademicAchievement[];
  relatedProjectIds?: readonly string[];
  approvedExternalLinks?: readonly AcademicExternalLink[];
  displayOrder: number;
  featured: boolean;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  /** Strictly internal verification metadata — never exposed publicly */
  internalNote?: string;
}

export interface ResolvedAcademicProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  href: string;
}

export interface PublishedAcademicInstitution {
  id: string;
  slug: string;
  name: string;
  institutionType: AcademicInstitutionType;
  website?: string;
  logo: AcademicLogoAsset | null;
  location?: string;
  description?: string;
}

export interface PublishedAcademicAchievement {
  id: string;
  title: string;
  issuer?: string;
  date?: string;
  description?: string;
}

export interface PublishedEducationRecord {
  id: string;
  slug: string;
  anchor: string;
  qualification: string;
  qualificationType: AcademicQualificationType;
  qualificationTypeLabel: string;
  fieldOfStudy: string;
  specialization?: string;
  department?: string;
  campus?: string;
  educationMode?: string;
  periodDisplay: string;
  periodDateTime?: string;
  status: AcademicStatus;
  statusLabel: string | null;
  location?: string;
  description?: string;
  gradeDisplay: string | null;
  academicHighlights: readonly string[];
  relevantCoursework: readonly string[];
  academicAchievements: readonly PublishedAcademicAchievement[];
  relatedProjects: readonly ResolvedAcademicProject[];
  approvedExternalLinks: readonly { label: string; href: string }[];
  institution: PublishedAcademicInstitution;
  featured: boolean;
}
