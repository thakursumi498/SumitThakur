import type { AvailabilityStatus } from "@/components/ui/StatusIndicator";
import type { ContactInquiryContext } from "./contact-inquiry";
import type { SocialProfile } from "./site";

/**
 * Strongly typed Phase 7.1–7.2 Contact Page & Dynamic Inquiry System contracts.
 */

export type ContactInquiryKind = "project" | "job" | "collaboration" | "general";

export type EmploymentTypeId = "full-time" | "part-time" | "contract" | "internship" | "other";

export type WorkArrangementId = "remote" | "hybrid" | "on-site" | "flexible";

export type CollaborationTypeId =
  | "startup-partnership"
  | "agency-partnership"
  | "technical-collaboration"
  | "open-source"
  | "other";

export type ProjectTimelineId = "asap" | "2-4-weeks" | "1-3-months" | "3-plus-months" | "flexible";

export type ProjectBudgetId = "under-25k" | "25k-50k" | "50k-100k" | "100k-plus" | "lets-discuss";

export interface InquiryTypeDefinition {
  readonly id: ContactInquiryKind;
  readonly number: string;
  readonly label: string;
  readonly shortDescription: string;
}

export interface ContactChoiceOption<TId extends string = string> {
  readonly id: TId;
  readonly label: string;
}

export interface ContactServiceOption {
  readonly id: string;
  readonly slug: string;
  readonly label: string;
  /** True for non-commercial hiring/role inquiries (legacy compatibility) */
  readonly isJobOpportunity?: boolean;
  /** Whether sourced from an owner-published service record vs verified discipline fallback */
  readonly source: "published-service" | "portfolio-discipline" | "inquiry-category";
}

export interface ContactBudgetOption {
  readonly id: ProjectBudgetId;
  readonly label: string;
  readonly note?: string;
}

export interface ContactPortraitData {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly blurDataURL?: string;
  readonly isDemo: boolean;
}

export interface VerifiedContactDetails {
  readonly email: string | null;
  readonly phone: string | null;
  readonly locationDisplay: string | null;
  readonly timezone: string;
  readonly availabilityStatus: AvailabilityStatus;
  readonly availabilityLabel: string | null;
  readonly responseTime: string | null;
}

export interface VerifiedSocialLink {
  readonly id: SocialProfile["id"];
  readonly label: string;
  readonly href: string;
  readonly handle: string | null;
}

export interface ContactInitialSelection {
  readonly inquiryType: ContactInquiryKind;
  readonly selectedServiceIds: readonly string[];
  readonly context: ContactInquiryContext | null;
  readonly contextLabel: string | null;
  readonly isJobOpportunityPreset: boolean;
}

/**
 * Unified React Hook Form state holding shared & branch inputs in memory so switching
 * inquiry types never discards typed information while outgoing payloads strip irrelevant fields.
 */
export interface ContactFormValuesState {
  inquiryType: ContactInquiryKind;
  name: string;
  email: string;
  organization: string;
  message: string;
  /* Project branch */
  services: string[];
  budget: string;
  timeline: string;
  websiteUrl: string;
  /* Job branch */
  company: string;
  roleTitle: string;
  employmentType: string;
  workArrangement: string;
  jobUrl: string;
  /* Collaboration branch */
  collaborationType: string;
  portfolioUrl: string;
  /* General branch */
  subject: string;
}

/** Legacy alias preserved for Phase 7.1 unit tests */
export interface ContactDraftFormState {
  name: string;
  email: string;
  organization: string;
  services: string[];
  budget: string;
  message: string;
}

export type ContactFieldErrorKey =
  | "name"
  | "email"
  | "organization"
  | "services"
  | "budget"
  | "timeline"
  | "websiteUrl"
  | "company"
  | "roleTitle"
  | "employmentType"
  | "workArrangement"
  | "jobUrl"
  | "collaborationType"
  | "portfolioUrl"
  | "subject"
  | "message";

export type ContactFieldErrors = Partial<Record<ContactFieldErrorKey, string>>;

export type ContactSubmissionStatus = "idle" | "validating" | "submitting" | "success" | "error";

export type ContactSubmissionErrorCode =
  | "validation_error"
  | "not_configured"
  | "rate_limited"
  | "network_error"
  | "timeout"
  | "server_error"
  | "unexpected_response";

export interface ContactSubmissionResponse {
  readonly ok: boolean;
  readonly code: "accepted" | ContactSubmissionErrorCode;
  readonly message: string;
  readonly id?: string | null;
  readonly fieldErrors?: Readonly<Partial<Record<ContactFieldErrorKey, string>>>;
}

export interface ContactPageData {
  readonly portrait: ContactPortraitData | null;
  readonly details: VerifiedContactDetails;
  readonly socials: readonly VerifiedSocialLink[];
  readonly serviceOptions: readonly ContactServiceOption[];
  readonly budgetOptions: readonly ContactBudgetOption[];
  readonly timelineOptions: readonly ContactChoiceOption<ProjectTimelineId>[];
  readonly employmentTypes: readonly ContactChoiceOption<EmploymentTypeId>[];
  readonly workArrangements: readonly ContactChoiceOption<WorkArrangementId>[];
  readonly collaborationTypes: readonly ContactChoiceOption<CollaborationTypeId>[];
  readonly initialSelection: ContactInitialSelection;
  readonly deliveryConfigured: boolean;
}
