export type ContactInquiryType =
  "service" | "collaboration" | "professional-opportunity" | "general";

export type ContactInquirySourcePage =
  "homepage" | "skills" | "services" | "about" | "work" | "faq";

/**
 * Validated, serializable public inquiry context passed via `/contact` URL query params
 * (Prompt 30 Sections 46–47). Strictly ignores invalid, draft, or unsafe query values.
 */
export interface ContactInquiryContext {
  readonly inquiryType: ContactInquiryType;
  readonly inquiryLabel: string;
  readonly serviceId?: string;
  readonly serviceSlug?: string;
  readonly serviceTitle?: string;
  readonly sourcePage?: ContactInquirySourcePage;
  readonly projectId?: string;
  readonly projectTitle?: string;
  readonly capabilityId?: string;
  readonly capabilityTitle?: string;
}

export interface ContactInquiryLinkInput {
  readonly serviceSlug?: string;
  readonly inquiryType?: ContactInquiryType;
  readonly sourcePage?: ContactInquirySourcePage;
  readonly projectSlug?: string;
  readonly capabilityId?: string;
}
