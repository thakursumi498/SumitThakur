import { z } from "zod";
import { contactConfig } from "@/config/contact";

// Disable Zod v4 `new Function` JIT compilation so strict production CSP
// (`script-src` without `'unsafe-eval'`) never emits CSP violations in browsers.
z.config({ jitless: true });
import type {
  CollaborationTypeId,
  ContactFormValuesState,
  ContactInquiryKind,
  EmploymentTypeId,
  ProjectBudgetId,
  ProjectTimelineId,
  WorkArrangementId,
} from "@/types/contact";

const BUDGET_IDS = contactConfig.budget.options.map((o) => o.id) as [
  ProjectBudgetId,
  ...ProjectBudgetId[],
];
const TIMELINE_IDS = contactConfig.timeline.options.map((o) => o.id) as [
  ProjectTimelineId,
  ...ProjectTimelineId[],
];
const EMPLOYMENT_IDS = contactConfig.employmentTypes.map((o) => o.id) as [
  EmploymentTypeId,
  ...EmploymentTypeId[],
];
const WORK_ARRANGEMENT_IDS = contactConfig.workArrangements.map((o) => o.id) as [
  WorkArrangementId,
  ...WorkArrangementId[],
];
const COLLABORATION_IDS = contactConfig.collaborationTypes.map((o) => o.id) as [
  CollaborationTypeId,
  ...CollaborationTypeId[],
];

/** Default permitted service IDs when no custom published service IDs are supplied */
export const DEFAULT_ALLOWED_SERVICE_IDS: readonly string[] = [
  ...contactConfig.defaultServiceOptions.map((s) => s.id),
  contactConfig.projectFallbackOption.id,
];

/**
 * Accepts international Unicode letters, spaces, and ordinary name punctuation (`-`, `'`, `.`, `,`).
 * Rejects control characters or HTML/script angle brackets.
 */
const SAFE_NAME_RE = /^[\p{L}\p{M}0-9\s.'’,-]+$/u;

/**
 * Safely validates and normalizes optional HTTP/HTTPS URLs.
 * - Empty or whitespace-only -> returns `""` (valid optional value).
 * - Rejects non-HTTP(S) schemes (`javascript:`, `data:`, `ftp:`, `file:`), credentials-in-URL,
 *   or invalid hostnames.
 * - Normalizes clean bare domains (e.g. `example.com/work`) by prefixing `https://`.
 */
export function normalizeOptionalHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (trimmed.length > contactConfig.limits.urlMax) {
    return null;
  }

  // Reject explicit non-http(s) protocols immediately before attempting normalization
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (schemeMatch) {
    const scheme = schemeMatch[1]!.toLowerCase();
    if (scheme !== "http" && scheme !== "https") {
      return null;
    }
  }

  // Reject spaces or angle brackets
  if (/[\s<>]/.test(trimmed)) {
    return null;
  }

  const candidate = schemeMatch ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".") || parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const optionalHttpUrlSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => normalizeOptionalHttpUrl(val) !== null, {
    message: "Enter a valid http:// or https:// website URL.",
  })
  .transform((val) => normalizeOptionalHttpUrl(val) ?? "");

const optionalBudgetSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => val === "" || (BUDGET_IDS as readonly string[]).includes(val), {
    message: "Select a valid estimated budget range.",
  });

const optionalTimelineSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => val === "" || (TIMELINE_IDS as readonly string[]).includes(val), {
    message: "Select a valid project timeline.",
  });

const optionalEmploymentTypeSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => val === "" || (EMPLOYMENT_IDS as readonly string[]).includes(val), {
    message: "Select a valid employment type.",
  });

const optionalWorkArrangementSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => val === "" || (WORK_ARRANGEMENT_IDS as readonly string[]).includes(val), {
    message: "Select a valid work arrangement.",
  });

const optionalCollaborationTypeSchema = z
  .string()
  .optional()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => val === "" || (COLLABORATION_IDS as readonly string[]).includes(val), {
    message: "Select a valid collaboration type.",
  });

/**
 * Shared baseline fields required across every inquiry type (Phase 7.2 Section 03).
 */
export const CommonInquirySchema = z.object({
  name: z
    .string()
    .transform((val) => val.trim().replace(/\s+/g, " "))
    .refine((val) => val.length > 0, { message: "Please enter your name." })
    .refine((val) => val.length >= contactConfig.limits.nameMin, {
      message: `Name must be at least ${contactConfig.limits.nameMin} characters.`,
    })
    .refine((val) => val.length <= contactConfig.limits.nameMax, {
      message: `Name must be ${contactConfig.limits.nameMax} characters or fewer.`,
    })
    .refine((val) => SAFE_NAME_RE.test(val), {
      message: "Please enter a valid name without special markup characters.",
    }),
  email: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, { message: "Please enter your email address." })
    .pipe(z.email({ message: "Enter a valid email address." })),
  message: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, { message: "Tell me a little about your inquiry." })
    .refine((val) => val.length >= contactConfig.limits.messageMin, {
      message: `Please write at least ${contactConfig.limits.messageMin} characters so I have helpful context.`,
    })
    .refine((val) => val.length <= contactConfig.limits.messageMax, {
      message: `Message must be ${contactConfig.limits.messageMax.toLocaleString()} characters or fewer.`,
    }),
});

/**
 * Builds the Project Inquiry schema validating selected service IDs against the active registry.
 */
export function createProjectInquirySchema(
  allowedServiceIds: readonly string[] = DEFAULT_ALLOWED_SERVICE_IDS
) {
  const allowedSet = new Set(allowedServiceIds);

  return CommonInquirySchema.extend({
    inquiryType: z.literal("project"),
    organization: z
      .string()
      .optional()
      .default("")
      .transform((val) => val.trim())
      .refine((val) => val.length <= contactConfig.limits.organizationMax, {
        message: `Organization must be ${contactConfig.limits.organizationMax} characters or fewer.`,
      }),
    services: z
      .array(z.string().trim())
      .optional()
      .default([])
      .transform((items) => Array.from(new Set(items.filter(Boolean))))
      .refine((items) => items.every((id) => allowedSet.has(id)), {
        message: "One or more selected services are not recognized.",
      }),
    budget: optionalBudgetSchema,
    timeline: optionalTimelineSchema,
    websiteUrl: optionalHttpUrlSchema,
    message: CommonInquirySchema.shape.message.refine((val) => val.length > 0, {
      message: "Tell me a little about your project.",
    }),
  });
}

export const ProjectInquirySchema = createProjectInquirySchema();

export const JobInquirySchema = CommonInquirySchema.extend({
  inquiryType: z.literal("job"),
  company: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, { message: "Please enter the company name." })
    .refine((val) => val.length <= contactConfig.limits.organizationMax, {
      message: `Company name must be ${contactConfig.limits.organizationMax} characters or fewer.`,
    }),
  roleTitle: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, { message: "Please enter the position or job title." })
    .refine((val) => val.length <= contactConfig.limits.roleTitleMax, {
      message: `Job title must be ${contactConfig.limits.roleTitleMax} characters or fewer.`,
    }),
  employmentType: optionalEmploymentTypeSchema,
  workArrangement: optionalWorkArrangementSchema,
  jobUrl: optionalHttpUrlSchema,
});

export const CollaborationInquirySchema = CommonInquirySchema.extend({
  inquiryType: z.literal("collaboration"),
  organization: z
    .string()
    .optional()
    .default("")
    .transform((val) => val.trim())
    .refine((val) => val.length <= contactConfig.limits.organizationMax, {
      message: `Organization must be ${contactConfig.limits.organizationMax} characters or fewer.`,
    }),
  collaborationType: optionalCollaborationTypeSchema,
  portfolioUrl: optionalHttpUrlSchema,
});

export const GeneralInquirySchema = CommonInquirySchema.extend({
  inquiryType: z.literal("general"),
  subject: z
    .string()
    .optional()
    .default("")
    .transform((val) => val.trim())
    .refine((val) => val.length <= contactConfig.limits.subjectMax, {
      message: `Subject must be ${contactConfig.limits.subjectMax} characters or fewer.`,
    }),
});

/**
 * Discriminated union schema shared across client RHF validation and `POST /api/contact`
 * (Phase 7.2 Sections 12 & 24).
 */
export function createContactInquirySchema(
  allowedServiceIds: readonly string[] = DEFAULT_ALLOWED_SERVICE_IDS
) {
  return z.discriminatedUnion("inquiryType", [
    createProjectInquirySchema(allowedServiceIds),
    JobInquirySchema,
    CollaborationInquirySchema,
    GeneralInquirySchema,
  ]);
}

export const ContactInquirySchema = createContactInquirySchema();

export type ProjectInquiryPayload = z.output<typeof ProjectInquirySchema>;
export type JobInquiryPayload = z.output<typeof JobInquirySchema>;
export type CollaborationInquiryPayload = z.output<typeof CollaborationInquirySchema>;
export type GeneralInquiryPayload = z.output<typeof GeneralInquirySchema>;
export type ContactInquiryPayload = z.output<typeof ContactInquirySchema>;

/**
 * Builds the clean, discriminated outgoing payload for the active inquiry type,
 * strictly stripping all fields belonging to inactive inquiry branches.
 */
export function buildInquiryPayloadFromForm(
  values: ContactFormValuesState
): Record<string, unknown> {
  const base = {
    name: values.name,
    email: values.email,
    message: values.message,
  };

  switch (values.inquiryType) {
    case "project":
      return {
        ...base,
        inquiryType: "project" as const,
        organization: values.organization,
        services: values.services,
        budget: values.budget,
        timeline: values.timeline,
        websiteUrl: values.websiteUrl,
      };
    case "job":
      return {
        ...base,
        inquiryType: "job" as const,
        company: values.company,
        roleTitle: values.roleTitle,
        employmentType: values.employmentType,
        workArrangement: values.workArrangement,
        jobUrl: values.jobUrl,
      };
    case "collaboration":
      return {
        ...base,
        inquiryType: "collaboration" as const,
        organization: values.organization,
        collaborationType: values.collaborationType,
        portfolioUrl: values.portfolioUrl,
      };
    case "general":
      return {
        ...base,
        inquiryType: "general" as const,
        subject: values.subject,
      };
  }
}

export function isContactInquiryKind(
  value: string | undefined | null
): value is ContactInquiryKind {
  return value === "project" || value === "job" || value === "collaboration" || value === "general";
}
