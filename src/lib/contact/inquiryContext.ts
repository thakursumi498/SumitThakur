import { CONTACT_INQUIRY_TYPE_LABELS } from "@/config/collaboration";
import type {
  ContactInquiryContext,
  ContactInquiryLinkInput,
  ContactInquirySourcePage,
  ContactInquiryType,
} from "@/types/contact-inquiry";
import type { PublishedService, ServiceCapabilitySource } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

const VALID_INQUIRY_TYPES = new Set<ContactInquiryType>([
  "service",
  "collaboration",
  "professional-opportunity",
  "general",
]);

const VALID_SOURCE_PAGES = new Set<ContactInquirySourcePage>([
  "homepage",
  "skills",
  "services",
  "about",
  "work",
  "faq",
]);

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Generates a validated, safe `/contact?...` inquiry link containing strictly
 * public identifiers (never emails, PII, or arbitrary user messages).
 */
export function buildContactInquiryHref(input: ContactInquiryLinkInput = {}): string {
  const params = new URLSearchParams();

  if (input.serviceSlug && SAFE_SLUG_RE.test(input.serviceSlug)) {
    params.set("service", input.serviceSlug);
  }
  if (input.inquiryType && VALID_INQUIRY_TYPES.has(input.inquiryType)) {
    // Omit redundant `type=service` when `service=` already establishes it, or keep when no service
    if (!(input.inquiryType === "service" && input.serviceSlug)) {
      params.set("type", input.inquiryType);
    }
  }
  if (input.sourcePage && VALID_SOURCE_PAGES.has(input.sourcePage)) {
    params.set("source", input.sourcePage);
  }
  if (input.projectSlug && SAFE_SLUG_RE.test(input.projectSlug)) {
    params.set("project", input.projectSlug);
  }
  if (input.capabilityId && SAFE_SLUG_RE.test(input.capabilityId)) {
    params.set("capability", input.capabilityId);
  }

  const query = params.toString();
  return query ? `/contact?${query}` : "/contact";
}

export interface ParseContactInquiryInput {
  readonly rawParams?: {
    readonly service?: string;
    readonly type?: string;
    readonly source?: string;
    readonly project?: string;
    readonly capability?: string;
  };
  readonly publishedServices?: readonly PublishedService[];
  readonly publishedProjects?: ReadonlyMap<string, TechnologyRelatedProject>;
  readonly publishedCapabilities?: ReadonlyMap<string, ServiceCapabilitySource>;
}

/**
 * Strictly parses `/contact` URL query parameters against known published entities.
 * Returns `null` when no valid context parameters are present; ignores invalid/draft/injected values.
 */
export function parseContactInquiryContext(
  input: ParseContactInquiryInput
): ContactInquiryContext | null {
  const raw = input.rawParams;
  if (!raw) return null;

  const cleanSlug = (val: string | undefined): string | undefined => {
    if (!val || typeof val !== "string") return undefined;
    const trimmed = val.trim().toLowerCase();
    return SAFE_SLUG_RE.test(trimmed) ? trimmed : undefined;
  };

  const serviceSlug = cleanSlug(raw.service);
  const matchedService = serviceSlug
    ? (input.publishedServices ?? []).find((s) => s.slug === serviceSlug)
    : undefined;

  const rawType = cleanSlug(raw.type) as ContactInquiryType | undefined;
  const matchedType = rawType && VALID_INQUIRY_TYPES.has(rawType) ? rawType : undefined;

  const rawSource = cleanSlug(raw.source) as ContactInquirySourcePage | undefined;
  const matchedSource = rawSource && VALID_SOURCE_PAGES.has(rawSource) ? rawSource : undefined;

  const projectSlug = cleanSlug(raw.project);
  const matchedProject = projectSlug ? input.publishedProjects?.get(projectSlug) : undefined;

  const capId = cleanSlug(raw.capability);
  const matchedCapability = capId ? input.publishedCapabilities?.get(capId) : undefined;

  if (!matchedService && !matchedType && !matchedProject && !matchedCapability) {
    return null;
  }

  const resolvedType: ContactInquiryType = matchedService ? "service" : (matchedType ?? "general");

  return {
    inquiryType: resolvedType,
    inquiryLabel: CONTACT_INQUIRY_TYPE_LABELS[resolvedType],
    serviceId: matchedService?.id,
    serviceSlug: matchedService?.slug,
    serviceTitle: matchedService?.title,
    sourcePage: matchedSource,
    projectId: matchedProject?.id,
    projectTitle: matchedProject?.title,
    capabilityId: matchedCapability?.id,
    capabilityTitle: matchedCapability?.title,
  };
}
