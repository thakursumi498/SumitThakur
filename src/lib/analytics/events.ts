/**
 * Minimal Privacy-Safe Analytics Event Taxonomy & PII Sanitizer (Phase 10.1 Sections 26–28).
 *
 * - Strictly allows ONLY 10 business-meaningful events.
 * - Strictly allows ONLY whitelisted scalar metadata keys (`projectSlug`, `source`, `category`,
 *   `serviceId`, `inquiryType`, `documentStatus`, `mode`, `platform`, `experimentId`).
 * - Actively rejects values resembling emails, phone numbers, query strings, URLs, or long freeform
 *   strings so visitor PII can never accidentally be transmitted.
 */

export const PORTFOLIO_ANALYTICS_EVENTS = [
  "project_opened",
  "project_filter_changed",
  "service_selected",
  "contact_started",
  "contact_submitted",
  "resume_download_clicked",
  "resume_mode_changed",
  "social_link_clicked",
  "playground_opened",
  "experiment_activated",
] as const;

export type PortfolioAnalyticsEventName = (typeof PORTFOLIO_ANALYTICS_EVENTS)[number];

export type AnalyticsEventPayloadMap = {
  project_opened: { readonly projectSlug: string; readonly source: string };
  project_filter_changed: { readonly category: string };
  service_selected: { readonly serviceId: string; readonly source?: string };
  contact_started: { readonly inquiryType: string };
  contact_submitted: { readonly inquiryType: string };
  resume_download_clicked: {
    readonly documentStatus: "draft" | "approved";
    readonly source: string;
  };
  resume_mode_changed: { readonly mode: "portfolio" | "recruiter" };
  social_link_clicked: { readonly platform: string; readonly source: string };
  playground_opened: { readonly source: string };
  experiment_activated: { readonly experimentId: string };
};

const ALLOWED_EVENT_SET = new Set<string>(PORTFOLIO_ANALYTICS_EVENTS);

const ALLOWED_PROPERTY_KEYS = new Set<string>([
  "projectSlug",
  "source",
  "category",
  "serviceId",
  "inquiryType",
  "documentStatus",
  "mode",
  "platform",
  "experimentId",
]);

const UNSAFE_VALUE_PATTERNS: readonly RegExp[] = [
  /@/, // email addresses
  /[?&#]/, // query strings / fragments
  /https?:\/\//i, // full URLs
  /\+?\d[\d\s().-]{6,}\d/, // phone-like digit sequences
];

const SAFE_TOKEN_RE = /^[a-zA-Z0-9 _.:/-]{1,64}$/;

export interface SanitizedAnalyticsEvent {
  readonly name: PortfolioAnalyticsEventName;
  readonly properties: Readonly<Record<string, string>>;
}

/**
 * Validates and sanitizes an analytics event + property bag before any transport sees it.
 * Returns `null` if the event name is unrecognized. Strips any disallowed or PII-like property.
 */
export function sanitizeAnalyticsEvent(
  name: string,
  rawProperties: Record<string, unknown> = {}
): SanitizedAnalyticsEvent | null {
  if (!ALLOWED_EVENT_SET.has(name)) {
    return null;
  }

  const safeProperties: Record<string, string> = {};

  for (const [key, rawValue] of Object.entries(rawProperties)) {
    if (!ALLOWED_PROPERTY_KEYS.has(key)) continue;
    if (typeof rawValue !== "string") continue;

    const trimmed = rawValue.trim();
    if (!trimmed || trimmed.length > 64) continue;
    if (!SAFE_TOKEN_RE.test(trimmed)) continue;
    if (UNSAFE_VALUE_PATTERNS.some((pattern) => pattern.test(trimmed))) continue;

    safeProperties[key] = trimmed;
  }

  return {
    name: name as PortfolioAnalyticsEventName,
    properties: safeProperties,
  };
}
