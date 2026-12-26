import { z } from "zod";

// Keep Zod v4 compatible with strict CSP (`script-src` without `'unsafe-eval'`).
z.config({ jitless: true });

const SAFE_IMAGE_EXTENSION_RE = /\.(webp|avif|png|jpe?g|svg)$/i;
const SAFE_PDF_EXTENSION_RE = /\.pdf$/i;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FOCAL_POINT_RE =
  /^(?:left|center|right|\d{1,3}(?:\.\d+)?%)(?:\s+(?:top|center|bottom|\d{1,3}(?:\.\d+)?%))?$/i;

export function isSafeHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".local")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isSafeRelativePath(value: string): boolean {
  if (!value.startsWith("/")) return false;
  if (value.startsWith("//")) return false;
  if (value.includes("..") || value.includes("\\") || value.includes("\0")) return false;
  return true;
}

export const slugSchema = z
  .string()
  .min(1, "Slug must not be empty")
  .regex(SLUG_RE, "Slug must use lowercase kebab-case ASCII letters, digits, and hyphens");

export const safeHttpsUrlSchema = z
  .string()
  .refine(isSafeHttpsUrl, "Public URL must use https:// and must not target localhost/.local");

export const safeRelativePathSchema = z
  .string()
  .refine(
    isSafeRelativePath,
    "Relative path must start with '/' and must not contain '..' or protocol-relative '//'"
  );

export const safePublicImagePathSchema = safeRelativePathSchema
  .refine((value) => value.startsWith("/images/"), "Image path must live under '/images/'")
  .refine(
    (value) => SAFE_IMAGE_EXTENSION_RE.test(value),
    "Image path must use an approved extension (.webp, .avif, .png, .jpg, .jpeg, .svg)"
  );

export const focalPointSchema = z
  .string()
  .trim()
  .regex(
    FOCAL_POINT_RE,
    "Focal point must be a valid CSS object-position value (e.g. '50% 16%', '50% 50%', 'center top')"
  );

export const socialProfileSchema = z.object({
  id: z.enum(["github", "linkedin", "x", "instagram"]),
  label: z.string().min(1),
  href: z.union([safeHttpsUrlSchema, z.null()]),
  handle: z.string().min(1).nullable(),
  status: z.enum(["verified", "draft"]),
  note: z.string().optional(),
});

export const profileContentSchema = z.object({
  fullName: z.string().min(2).max(120),
  displayName: z.string().min(2).max(120),
  firstName: z.string().min(1).max(60),
  lastName: z.string().min(1).max(60),
  brandSignature: z.string().min(2).max(80),
  professionalTitle: z.string().min(2).max(160),
  professionalPositioning: z.array(z.string().min(2).max(120)).min(1),
  location: z.object({
    city: z.string().min(1),
    region: z.string().min(1),
    country: z.string().min(1),
    display: z.string().min(1),
    shortDisplay: z.string().min(1),
    timezone: z.string().min(3),
    status: z.enum(["verified", "draft"]),
  }),
  socialLinks: z.array(socialProfileSchema),
});

export const availabilityContentSchema = z.object({
  state: z.enum([
    "available-work",
    "selected-projects",
    "open-collaboration",
    "unavailable",
    "unconfigured",
  ]),
  status: z.enum(["verified", "draft"]),
  showStatus: z.boolean(),
  publicMessage: z.string().min(2).max(240).nullable(),
  responseWindow: z.string().min(2).max(160).nullable(),
  channels: z.object({
    freelance: z.object({
      enabled: z.boolean(),
      status: z.enum(["verified", "draft"]),
      note: z.string().optional(),
    }),
    employment: z.object({
      enabled: z.boolean(),
      status: z.enum(["verified", "draft"]),
      note: z.string().optional(),
    }),
    collaboration: z.object({
      enabled: z.boolean(),
      status: z.enum(["verified", "draft"]),
      note: z.string().optional(),
    }),
  }),
});

export const assetRecordSchema = z.object({
  id: slugSchema,
  category: z.enum(["profile", "about", "project"]),
  projectSlug: slugSchema.optional(),
  src: safePublicImagePathSchema,
  realSrc: safePublicImagePathSchema.refine(
    (value) => value.startsWith("/images/real/"),
    "Replacement realSrc must live under '/images/real/'"
  ),
  alt: z.string().min(5, "Asset alt text must concisely describe the visual"),
  width: z.number().int().positive().max(8000),
  height: z.number().int().positive().max(8000),
  aspectRatio: z.enum(["4:5", "1:1", "3:2", "4:3", "16:9", "9:16"]),
  focalPoint: focalPointSchema,
  mobileFocalPoint: focalPointSchema.optional(),
  blurDataURL: z.string().startsWith("data:image/"),
  isDemo: z.boolean(),
  isConceptVisual: z.boolean(),
  approvedForPublication: z.boolean(),
  source: z.string().min(3),
  license: z.string().min(3),
  attribution: z.string().nullable(),
  sizeKb: z.number().nonnegative(),
  replacementSpec: z.string().min(5),
});

const projectExternalLinkSchema = z.object({
  label: z.string().min(1),
  url: safeHttpsUrlSchema,
  type: z.enum(["live", "demo", "github", "documentation", "app-store", "play-store", "other"]),
  visibility: z
    .enum(["public", "private", "internal"])
    .refine(
      (v) => v === "public",
      "Only 'public' external project links may be included in public project registries"
    ),
});

export const projectContentSchema = z.object({
  id: slugSchema,
  slug: slugSchema,
  title: z.string().min(2).max(160),
  summary: z.string().min(10).max(500),
  primaryCategory: z.string().min(2).max(80),
  categories: z.array(slugSchema).min(1),
  projectType: z.string().min(2).max(120).optional(),
  featured: z.boolean(),
  published: z.boolean(),
  displayOrder: z.number().int().positive(),
  links: z.object({
    live: projectExternalLinkSchema.optional(),
    github: projectExternalLinkSchema.optional(),
    demo: projectExternalLinkSchema.optional(),
    documentation: projectExternalLinkSchema.optional(),
    appStore: projectExternalLinkSchema.optional(),
    playStore: projectExternalLinkSchema.optional(),
    other: z.array(projectExternalLinkSchema).optional(),
  }),
  relatedSlugs: z.array(slugSchema).optional(),
});

export const experienceContentSchema = z.object({
  id: slugSchema,
  slug: slugSchema,
  organizationId: slugSchema,
  roleTitle: z.string().min(2).max(160),
  period: z.object({
    startDate: z.string().min(4),
    endDate: z.string().min(4).optional(),
    isCurrent: z.boolean(),
    datePrecision: z.enum(["month", "year"]),
  }),
  location: z.string().min(2).optional(),
  summary: z.string().min(10).optional(),
  published: z.boolean(),
  contentStatus: z.enum(["verified", "draft"]),
  publicationState: z.enum(["draft", "review", "approved", "published"]).optional(),
  displayOrder: z.number().int().positive().optional(),
});

export const educationContentSchema = z.object({
  id: slugSchema,
  slug: slugSchema,
  institutionId: slugSchema,
  qualification: z.string().min(2).max(200),
  fieldOfStudy: z.string().min(2).max(160).optional(),
  batchLabel: z.string().min(2).max(80).optional(),
  status: z.enum(["in-progress", "completed", "expected"]),
  location: z.string().min(2).optional(),
  published: z.boolean(),
  approvedForPublication: z.boolean(),
  displayOrder: z.number().int().positive(),
});

export const certificationContentSchema = z.object({
  id: slugSchema,
  slug: slugSchema,
  title: z.string().min(2).max(200),
  issuerId: slugSchema,
  verificationUrl: safeHttpsUrlSchema.nullable().optional(),
  published: z.boolean(),
  approvedForPublication: z.boolean(),
  displayOrder: z.number().int().positive(),
});

export const skillContentSchema = z.object({
  id: slugSchema,
  slug: slugSchema,
  name: z.string().min(1).max(100),
  category: z.string().min(2),
  published: z.boolean(),
  approvalStatus: z.enum(["pending-approval", "draft", "published", "archived"]),
  displayOrder: z.number().int().positive(),
});

export const serviceContentSchema = z.object({
  id: slugSchema,
  slug: slugSchema,
  title: z.string().min(2).max(160),
  shortTitle: z.string().min(2).max(80),
  summary: z.string().min(10).max(500),
  description: z.string().min(10).max(1200),
  displayOrder: z.number().int().positive(),
  featured: z.boolean(),
  publicationStatus: z.enum(["pending-approval", "draft", "published", "archived"]),
  relatedProjectIds: z.array(slugSchema).optional(),
  relatedTechnologyIds: z.array(slugSchema).optional(),
});

export const testimonialContentSchema = z.object({
  id: slugSchema,
  authorName: z.string().min(2).max(120),
  organization: z.string().min(2).max(140),
  role: z.string().min(2).max(120),
  relationship: z.string().min(2).max(120),
  quote: z.string().min(12).max(800),
  relatedProjectSlug: slugSchema.optional(),
  portraitAssetId: slugSchema.nullable().optional(),
  publicationPermission: z.boolean(),
  approvedForPublication: z.boolean(),
  status: z.enum(["draft", "published", "archived"]),
  displayOrder: z.number().int().positive(),
});

export const resumeContentSchema = z.object({
  route: z.literal("/resume"),
  document: z.object({
    filePath: safeRelativePathSchema
      .refine(
        (value) => value.startsWith("/resume/") || value.startsWith("/documents/"),
        "Resume PDF path must live under '/resume/' or '/documents/'"
      )
      .refine((value) => SAFE_PDF_EXTENSION_RE.test(value), "Resume filePath must end with .pdf"),
    downloadFilename: z
      .string()
      .min(5)
      .refine((value) => SAFE_PDF_EXTENSION_RE.test(value), "Download filename must end with .pdf"),
    status: z.enum(["draft", "approved"]),
    lastUpdated: z.string().nullable(),
    draftNotice: z.string().min(10),
  }),
  visibility: z.object({
    showDownloadCv: z.boolean(),
    showContactDetails: z.boolean(),
    showSocialLinks: z.boolean(),
    showCertifications: z.boolean(),
    showHeroPortrait: z.boolean(),
    enableRecruiterMode: z.boolean(),
    featuredProjectSlugs: z.array(slugSchema).nullable(),
    allowSearchIndexing: z.boolean(),
  }),
});

export const navigationItemSchema = z.object({
  id: slugSchema,
  label: z.string().min(1).max(60),
  href: safeRelativePathSchema,
  description: z.string().min(5).max(240),
  showInHeader: z.boolean(),
  showInMenu: z.boolean(),
  showInFooter: z.boolean(),
});

export const experimentContentSchema = z.object({
  id: z.enum([
    "magnetic-field",
    "interactive-typography",
    "interactive-material",
    "image-distortion",
    "draggable-composition",
  ]),
  componentKey: z.enum([
    "magnetic-field",
    "interactive-typography",
    "interactive-material",
    "image-distortion",
    "draggable-composition",
  ]),
  slug: slugSchema,
  number: z.string().regex(/^\d{2}$/),
  title: z.string().min(2).max(120),
  description: z.string().min(10).max(500),
  previewAssetId: slugSchema.nullable(),
  previewAsset: safePublicImagePathSchema.nullable(),
  usesWebGL: z.boolean(),
  enabled: z.boolean(),
  isPersonalDemo: z.literal(true),
  accessibilityNotes: z.string().min(10),
});
