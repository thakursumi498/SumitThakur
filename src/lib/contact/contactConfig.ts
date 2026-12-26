import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import type { AvailabilityStatus } from "@/components/ui/StatusIndicator";
import type { ContactInquiryPayload } from "@/lib/contact/schema";
import type {
  ContactDraftFormState,
  ContactFieldErrors,
  ContactInitialSelection,
  ContactInquiryKind,
  ContactServiceOption,
  VerifiedContactDetails,
  VerifiedSocialLink,
} from "@/types/contact";
import type { ContactInquiryContext } from "@/types/contact-inquiry";
import type { PublishedService } from "@/types/service";
import type { SiteConfig } from "@/types/site";

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Known contextual slug aliases linking services/skills/FAQ query links into project service IDs.
 */
const SERVICE_ALIAS_MAP: Readonly<Record<string, string>> = {
  "website-development": "website-development",
  "creative-web-development": "website-development",
  "web-development": "website-development",
  "full-stack": "full-stack-development",
  "full-stack-development": "full-stack-development",
  "ai-automation": "ai-automation",
  "ai-intelligent-automation": "ai-automation",
  "saas-development": "saas-development",
  "saas-digital-products": "saas-development",
  "digital-products": "saas-development",
  "custom-software": "custom-software",
  "backend-api-engineering": "custom-software",
  other: "other",
};

/**
 * Maps validated URL `?type=` values into canonical Phase 7.2 `ContactInquiryKind` IDs.
 */
const TYPE_PARAM_MAP: Readonly<Record<string, ContactInquiryKind>> = {
  project: "project",
  service: "project",
  job: "job",
  "job-opportunity": "job",
  "professional-opportunity": "job",
  collaboration: "collaboration",
  general: "general",
};

/**
 * Validates that an external social link uses safe `https:` without embedded credentials.
 */
export function isSafeSocialUrl(rawUrl: string | null | undefined): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && Boolean(parsed.hostname) && !parsed.username;
  } catch {
    return false;
  }
}

/**
 * Formats a `Date` into a concise editorial local-time string using `Intl.DateTimeFormat`
 * (e.g., `"08:45 PM IST"` for `Asia/Kolkata`). Falls back cleanly if timezone is invalid.
 */
export function formatLocalTime(
  date: Date,
  timeZone: string = siteConfig.location.timezone
): { time: string; zoneAbbr: string; formatted: string } {
  const safeZone = timeZone?.trim() || "Asia/Kolkata";
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: safeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).formatToParts(date);

    const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
    const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
    const dayPeriod = (parts.find((p) => p.type === "dayPeriod")?.value ?? "").toUpperCase();
    const rawZone = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    const zoneAbbr =
      safeZone === "Asia/Kolkata" && (rawZone === "GMT+5:30" || rawZone === "UTC+5:30")
        ? "IST"
        : rawZone || "IST";

    const time = `${hour}:${minute}${dayPeriod ? ` ${dayPeriod}` : ""}`;
    return {
      time,
      zoneAbbr,
      formatted: `${time} ${zoneAbbr}`.trim(),
    };
  } catch {
    return {
      time: "--:--",
      zoneAbbr: "IST",
      formatted: "--:-- IST",
    };
  }
}

/**
 * Extracts strictly verified public contact details from `siteConfig`.
 */
export function getVerifiedContactDetails(config: SiteConfig = siteConfig): VerifiedContactDetails {
  const email =
    config.contact.email.status === "verified" && config.contact.email.value?.trim()
      ? config.contact.email.value.trim()
      : null;

  const phone =
    config.contact.phone.status === "verified" && config.contact.phone.value?.trim()
      ? config.contact.phone.value.trim()
      : null;

  const locationDisplay =
    config.location.status === "verified" && config.location.display.trim()
      ? config.location.display.trim()
      : null;

  const availState = config.contact.availabilityState;
  const isAvailVerified = availState.status === "verified" && availState.value !== "unconfigured";

  const availabilityStatus: AvailabilityStatus = isAvailVerified ? availState.value : "hidden";

  const availabilityLabel =
    isAvailVerified && config.contact.availability.status === "verified"
      ? config.contact.availability.value
      : null;

  const responseTime =
    config.contact.responseTime.status === "verified" && config.contact.responseTime.value?.trim()
      ? config.contact.responseTime.value.trim()
      : null;

  return {
    email,
    phone,
    locationDisplay,
    timezone: config.location.timezone,
    availabilityStatus,
    availabilityLabel,
    responseTime,
  };
}

/**
 * Returns strictly verified, safe `https://` public social profiles.
 */
export function getVerifiedSocialLinks(
  config: SiteConfig = siteConfig
): readonly VerifiedSocialLink[] {
  return config.socials
    .filter((profile) => profile.status === "verified" && isSafeSocialUrl(profile.href))
    .map((profile) => ({
      id: profile.id,
      label: profile.label,
      href: profile.href!.trim(),
      handle: profile.handle?.trim() || null,
    }));
}

/**
 * Builds the Project Inquiry service selector options directly from owner-published services
 * when available, falling back cleanly to Sumit Thakur's verified portfolio disciplines, plus
 * "Other" for custom technical scopes (Job Opportunity is its own top-level inquiry type).
 */
export function resolveContactServiceOptions(
  publishedServices: readonly PublishedService[] = []
): readonly ContactServiceOption[] {
  const coreOptions: ContactServiceOption[] =
    publishedServices.length > 0
      ? publishedServices.map((service) => ({
          id: service.slug,
          slug: service.slug,
          label: service.title,
          source: "published-service" as const,
        }))
      : [...contactConfig.defaultServiceOptions];

  const seenIds = new Set(coreOptions.map((item) => item.id));
  const combined = [...coreOptions];

  if (!seenIds.has(contactConfig.projectFallbackOption.id)) {
    combined.push(contactConfig.projectFallbackOption);
  }

  return combined;
}

/**
 * Resolves safe initial inquiry type and service preselection from URL query parameters
 * (`?type=project&service=website-development`, `?type=job`, `?type=collaboration`, etc.)
 * and any parsed `ContactInquiryContext`. Silently ignores invalid, injected, or PII params.
 */
export function resolveInitialContactSelection(input: {
  readonly rawParams?: {
    readonly service?: string;
    readonly type?: string;
  };
  readonly serviceOptions: readonly ContactServiceOption[];
  readonly inquiryContext: ContactInquiryContext | null;
}): ContactInitialSelection {
  const { rawParams, serviceOptions, inquiryContext } = input;
  const optionById = new Map(serviceOptions.map((opt) => [opt.id, opt]));
  const optionBySlug = new Map(serviceOptions.map((opt) => [opt.slug, opt]));

  const cleanToken = (value: string | undefined): string | undefined => {
    if (!value || typeof value !== "string") return undefined;
    const normalized = value.trim().toLowerCase();
    return SAFE_SLUG_RE.test(normalized) ? normalized : undefined;
  };

  const selected = new Set<string>();
  let matchedContextLabel: string | null = null;

  // 1. Determine inquiry type from explicit `?type=` or parsed `inquiryContext`
  const rawTypeToken = cleanToken(rawParams?.type);
  let resolvedInquiryType: ContactInquiryKind = "project";

  if (rawTypeToken && TYPE_PARAM_MAP[rawTypeToken]) {
    resolvedInquiryType = TYPE_PARAM_MAP[rawTypeToken]!;
  } else if (inquiryContext) {
    if (inquiryContext.inquiryType === "professional-opportunity") {
      resolvedInquiryType = "job";
    } else if (inquiryContext.inquiryType === "collaboration") {
      resolvedInquiryType = "collaboration";
    } else if (inquiryContext.inquiryType === "general") {
      resolvedInquiryType = "general";
    } else {
      resolvedInquiryType = "project";
    }
  }

  // 2. Match validated service slug (only meaningful for project inquiries or when type is absent)
  if (inquiryContext?.serviceSlug) {
    const direct =
      optionBySlug.get(inquiryContext.serviceSlug) ?? optionById.get(inquiryContext.serviceSlug);
    if (direct) {
      resolvedInquiryType = "project";
      selected.add(direct.id);
      matchedContextLabel = `Service Inquiry — ${direct.label}`;
    }
  }

  const rawService = cleanToken(rawParams?.service);
  if (rawService) {
    const mapped =
      optionBySlug.get(rawService) ??
      optionById.get(rawService) ??
      (SERVICE_ALIAS_MAP[rawService] ? optionById.get(SERVICE_ALIAS_MAP[rawService]) : undefined);
    if (mapped) {
      resolvedInquiryType = "project";
      selected.add(mapped.id);
      if (!matchedContextLabel) {
        matchedContextLabel = `Preselected service — ${mapped.label}`;
      }
    }
  }

  // 3. Build natural context label for non-service deep links
  if (!matchedContextLabel) {
    if (
      rawTypeToken === "job" ||
      rawTypeToken === "job-opportunity" ||
      rawTypeToken === "professional-opportunity"
    ) {
      matchedContextLabel = "Inquiry focus — Job Opportunity";
    } else if (rawTypeToken === "collaboration") {
      matchedContextLabel = "Inquiry focus — Collaboration";
    } else if (rawTypeToken === "general") {
      matchedContextLabel = "Inquiry focus — General Inquiry";
    } else if (inquiryContext) {
      if (inquiryContext.projectTitle) {
        matchedContextLabel = `Project context — ${inquiryContext.projectTitle}`;
      } else if (inquiryContext.capabilityTitle) {
        matchedContextLabel = `Capability focus — ${inquiryContext.capabilityTitle}`;
      } else if (resolvedInquiryType !== "project" || rawTypeToken) {
        matchedContextLabel = inquiryContext.inquiryLabel;
      }
    }
  }

  return {
    inquiryType: resolvedInquiryType,
    selectedServiceIds: resolvedInquiryType === "project" ? Array.from(selected) : [],
    context: inquiryContext,
    contextLabel: matchedContextLabel,
    isJobOpportunityPreset: resolvedInquiryType === "job",
  };
}

/**
 * Legacy helper retained for Phase 7.1 compatibility.
 */
export function isBudgetHiddenForSelection(
  selectedServiceIds: readonly string[],
  serviceOptions: readonly ContactServiceOption[]
): boolean {
  if (selectedServiceIds.length === 0) return false;
  const jobIds = new Set(
    serviceOptions
      .filter((opt) => opt.isJobOpportunity || opt.id === "job-opportunity")
      .map((opt) => opt.id)
  );
  return selectedServiceIds.every((id) => jobIds.has(id));
}

/**
 * Legacy validator helper retained for backwards compatibility.
 */
export function validateContactDraftFields(values: ContactDraftFormState): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = "Please enter your name.";
  } else if (trimmedName.length < contactConfig.limits.nameMin) {
    errors.name = `Name must be at least ${contactConfig.limits.nameMin} characters.`;
  } else if (trimmedName.length > contactConfig.limits.nameMax) {
    errors.name = `Name must be ${contactConfig.limits.nameMax} characters or fewer.`;
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  const trimmedMessage = values.message.trim();
  if (!trimmedMessage) {
    errors.message = "Tell me a little about your project.";
  } else if (trimmedMessage.length < contactConfig.limits.messageMin) {
    errors.message = `Please write at least ${contactConfig.limits.messageMin} characters so I have helpful context.`;
  } else if (trimmedMessage.length > contactConfig.limits.messageMax) {
    errors.message = `Message must be ${contactConfig.limits.messageMax.toLocaleString()} characters or fewer.`;
  }

  return errors;
}

/**
 * Formats any validated discriminated `ContactInquiryPayload` into a clean, readable
 * plain-text summary (used by both the unconfigured-backend Copy action and email dispatch).
 */
export function formatDiscriminatedInquirySummary(
  payload: ContactInquiryPayload,
  serviceOptions: readonly ContactServiceOption[] = contactConfig.defaultServiceOptions
): string {
  const inquiryLabel =
    contactConfig.inquiryTypes.find((t) => t.id === payload.inquiryType)?.label ??
    payload.inquiryType;

  const lines: Array<string | null> = [
    `Inquiry Type: ${inquiryLabel}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
  ];

  switch (payload.inquiryType) {
    case "project": {
      const svcMap = new Map(serviceOptions.map((s) => [s.id, s.label]));
      const svcLabels = payload.services.map((id) => svcMap.get(id) ?? id);
      const budgetLabel = contactConfig.budget.options.find((b) => b.id === payload.budget)?.label;
      const timelineLabel = contactConfig.timeline.options.find(
        (t) => t.id === payload.timeline
      )?.label;

      lines.push(
        payload.organization ? `Organization: ${payload.organization}` : null,
        svcLabels.length > 0 ? `Services: ${svcLabels.join(", ")}` : null,
        budgetLabel ? `Estimated Budget: ${budgetLabel}` : null,
        timelineLabel ? `Preferred Timeline: ${timelineLabel}` : null,
        payload.websiteUrl ? `Website: ${payload.websiteUrl}` : null
      );
      break;
    }
    case "job": {
      const empLabel = contactConfig.employmentTypes.find(
        (e) => e.id === payload.employmentType
      )?.label;
      const arrLabel = contactConfig.workArrangements.find(
        (w) => w.id === payload.workArrangement
      )?.label;

      lines.push(
        `Company: ${payload.company}`,
        `Role: ${payload.roleTitle}`,
        empLabel ? `Employment Type: ${empLabel}` : null,
        arrLabel ? `Work Arrangement: ${arrLabel}` : null,
        payload.jobUrl ? `Job Description URL: ${payload.jobUrl}` : null
      );
      break;
    }
    case "collaboration": {
      const collabLabel = contactConfig.collaborationTypes.find(
        (c) => c.id === payload.collaborationType
      )?.label;

      lines.push(
        payload.organization ? `Organization: ${payload.organization}` : null,
        collabLabel ? `Collaboration Type: ${collabLabel}` : null,
        payload.portfolioUrl ? `Website / Portfolio: ${payload.portfolioUrl}` : null
      );
      break;
    }
    case "general": {
      lines.push(payload.subject ? `Subject: ${payload.subject}` : null);
      break;
    }
  }

  lines.push("", payload.message);
  return lines.filter((line): line is string => line !== null).join("\n");
}

/**
 * Legacy helper retained for Phase 7.1 unit tests.
 */
export function buildInquirySummaryText(
  values: ContactDraftFormState,
  serviceOptions: readonly ContactServiceOption[],
  budgetLabel: string | null
): string {
  const optionLookup = new Map(serviceOptions.map((opt) => [opt.id, opt.label]));
  const selectedLabels = values.services
    .map((id) => optionLookup.get(id))
    .filter((label): label is string => Boolean(label));

  return [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    values.organization.trim() ? `Organization: ${values.organization.trim()}` : null,
    selectedLabels.length > 0 ? `Services / Focus: ${selectedLabels.join(", ")}` : null,
    budgetLabel ? `Estimated Budget: ${budgetLabel}` : null,
    "",
    values.message.trim(),
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
