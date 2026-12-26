import type { EducationPublicationState } from "./education";
import type { ContentStatus } from "./site";

export type CredentialType =
  | "professional-certification"
  | "course-completion"
  | "training-certificate"
  | "digital-badge"
  | "participation-certificate"
  | "assessment-credential"
  | "professional-license"
  | "other";

export type CredentialCategoryId =
  | "software-engineering"
  | "web-development"
  | "artificial-intelligence"
  | "cloud-computing"
  | "cybersecurity"
  | "data-science"
  | "devops"
  | "programming"
  | "professional-development";

export type CredentialVerificationStatus =
  | "verified"
  | "verification-link-available"
  | "document-reviewed"
  | "unverified"
  | "verification-unavailable";

export type CredentialValidityType = "expires" | "no-expiration" | "unknown";

export type ComputedCredentialValidityState = "active" | "expired" | "no-expiration" | "unknown";

export type CredentialIssuerCategory =
  | "technology-company"
  | "university"
  | "professional-association"
  | "online-learning-provider"
  | "training-organization"
  | "certification-authority";

export interface CredentialIssuerLogo {
  src: string;
  alt: string;
  width: number;
  height: number;
  approvedForPublication: boolean;
  devSpecimen?: boolean;
}

export interface CredentialIssuer {
  id: string;
  slug: string;
  name: string;
  category?: CredentialIssuerCategory;
  website?: string;
  logo?: CredentialIssuerLogo | null;
  description?: string;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  internalNote?: string;
}

export interface CredentialImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  orientation?: "landscape" | "portrait" | "square";
  redactedPreview?: boolean;
  approvedForPublication: boolean;
  /** Strictly for clearly labeled non-production design-system fixtures only */
  devSpecimen?: boolean;
}

export interface CredentialDocumentAsset {
  href: string;
  format: "PDF" | "PNG" | "WebP";
  label?: string;
  accessibilityNote?: string;
  approvedForPublication: boolean;
}

export interface ProfessionalCredential {
  id: string;
  slug: string;
  title: string;
  issuerId: string;
  credentialType: CredentialType;
  categoryIds: readonly CredentialCategoryId[];
  /** ISO YYYY-MM or YYYY */
  issueDate: string;
  /** ISO YYYY-MM or YYYY when validityType === "expires" */
  expirationDate?: string;
  validityType: CredentialValidityType;
  /** Only shareable public credential IDs — never private registration numbers */
  credentialId?: string;
  /** Official issuer HTTPS verification URL */
  credentialUrl?: string;
  description?: string;
  skills?: readonly string[];
  thumbnail?: CredentialImageAsset | null;
  previewAsset?: CredentialImageAsset | null;
  fullAsset?: CredentialImageAsset | null;
  documentAsset?: CredentialDocumentAsset | null;
  verificationStatus: CredentialVerificationStatus;
  /** ISO YYYY-MM-DD when checked against authoritative source */
  verificationCheckedAt?: string;
  credentialLevel?: string;
  associatedEducationIds?: readonly string[];
  associatedExperienceIds?: readonly string[];
  associatedProjectIds?: readonly string[];
  renewalDate?: string;
  certificateLanguage?: string;
  /** Strictly internal — stripped from all public payloads */
  evidenceReference?: string;
  displayOrder: number;
  featured: boolean;
  contentStatus: ContentStatus;
  publicationState: EducationPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  internalNote?: string;
}

export interface ComputedCredentialValidity {
  state: ComputedCredentialValidityState;
  label: string;
  issueLabel: string;
  expirationLabel?: string;
}

export interface PublishedCredentialIssuer {
  id: string;
  slug: string;
  name: string;
  website?: string;
  logo: CredentialIssuerLogo | null;
  description?: string;
}

export interface PublishedCredential {
  id: string;
  slug: string;
  title: string;
  issuer: PublishedCredentialIssuer;
  credentialType: CredentialType;
  credentialTypeLabel: string;
  categoryIds: readonly CredentialCategoryId[];
  issueDate: string;
  expirationDate?: string;
  validity: ComputedCredentialValidity;
  credentialId?: string;
  credentialUrl?: string;
  description?: string;
  skills: readonly string[];
  thumbnail: CredentialImageAsset | null;
  previewAsset: CredentialImageAsset | null;
  fullAsset: CredentialImageAsset | null;
  documentAsset: CredentialDocumentAsset | null;
  verificationStatus: CredentialVerificationStatus;
  verificationLabel: string;
  verificationCheckedAt?: string;
  credentialLevel?: string;
  featured: boolean;
}

export interface CredentialCategoryWithCount {
  id: "all" | CredentialCategoryId;
  label: string;
  count: number;
}
