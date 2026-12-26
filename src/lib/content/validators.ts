import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import { demoAssetConfig } from "@/config/assets";
import { isProductionOriginConfigured } from "@/config/seo";
import { TECHNOLOGIES } from "@/config/technologies";
import { hasApprovedPortfolioAsset } from "@/lib/assets/publication";
import {
  assetRecordSchema,
  availabilityContentSchema,
  certificationContentSchema,
  educationContentSchema,
  experienceContentSchema,
  experimentContentSchema,
  navigationItemSchema,
  profileContentSchema,
  projectContentSchema,
  resumeContentSchema,
  serviceContentSchema,
  skillContentSchema,
  testimonialContentSchema,
} from "./schemas";
import type {
  ContentDomain,
  ContentValidationIssue,
  ContentValidationReport,
  PortfolioContentBundle,
} from "./types";

const KNOWN_PUBLIC_ROUTES = new Set<string>([
  "/",
  "/work",
  "/about",
  "/experience",
  "/skills",
  "/services",
  "/contact",
  "/resume",
  "/playground",
  "/privacy",
]);

const SECRET_OR_INTERNAL_PATTERNS: readonly {
  readonly code: string;
  readonly label: string;
  readonly regex: RegExp;
}[] = [
  {
    code: "SECRET_RESEND_KEY",
    label: "Resend API key",
    regex: /\bre_[A-Za-z0-9]{16,}\b/,
  },
  {
    code: "SECRET_API_KEY",
    label: "API secret key token",
    regex:
      /\b(?:sk_live_|sk_test_|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z\-_]{25,}|AKIA[0-9A-Z]{16})\b/,
  },
  {
    code: "SECRET_PRIVATE_KEY",
    label: "PEM private key block",
    regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
  {
    code: "INTERNAL_LOCALHOST_URL",
    label: "Localhost or internal URL in public content",
    regex: /\bhttps?:\/\/(?:localhost|127\.0\.0\.1|[a-z0-9.-]+\.(?:internal|local))(?::\d+)?/i,
  },
];

function pushZodIssues(
  issues: ContentValidationIssue[],
  domain: ContentDomain,
  id: string | undefined,
  zodError: z.ZodError
): void {
  for (const issue of zodError.issues) {
    issues.push({
      code: `${domain.toUpperCase()}_SCHEMA_INVALID`,
      severity: "error",
      domain,
      id,
      field: issue.path.join(".") || undefined,
      message: issue.message,
      isLaunchBlocker: true,
    });
  }
}

function checkUniqueKeys(
  issues: ContentValidationIssue[],
  domain: ContentDomain,
  items: readonly { readonly id: string; readonly slug?: string }[]
): void {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const item of items) {
    if (seenIds.has(item.id)) {
      issues.push({
        code: `${domain.toUpperCase()}_DUPLICATE_ID`,
        severity: "error",
        domain,
        id: item.id,
        field: "id",
        message: `Duplicate ${domain} id "${item.id}".`,
        isLaunchBlocker: true,
      });
    } else {
      seenIds.add(item.id);
    }

    if (item.slug) {
      if (seenSlugs.has(item.slug)) {
        issues.push({
          code: `${domain.toUpperCase()}_DUPLICATE_SLUG`,
          severity: "error",
          domain,
          id: item.id,
          field: "slug",
          message: `Duplicate ${domain} slug "${item.slug}".`,
          isLaunchBlocker: true,
        });
      } else {
        seenSlugs.add(item.slug);
      }
    }
  }
}

function collectPublicStrings(
  value: unknown,
  pathPrefix: string,
  out: { path: string; text: string }[]
): void {
  if (typeof value === "string") {
    if (value.trim().length > 0 && !value.startsWith("data:image/")) {
      out.push({ path: pathPrefix, text: value });
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => collectPublicStrings(entry, `${pathPrefix}[${index}]`, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      // Skip strictly server-only editorial notes that never render publicly
      if (key === "privateNotes" || key === "internalNote" || key === "note") continue;
      collectPublicStrings(nested, pathPrefix ? `${pathPrefix}.${key}` : key, out);
    }
  }
}

/**
 * Scans public portfolio content payloads for accidental credentials, tokens, or internal URLs.
 */
export function scanPublicContentForLeaks(
  payload: unknown,
  domain: ContentDomain = "security"
): ContentValidationIssue[] {
  const strings: { path: string; text: string }[] = [];
  collectPublicStrings(payload, "", strings);
  const findings: ContentValidationIssue[] = [];

  for (const entry of strings) {
    for (const pattern of SECRET_OR_INTERNAL_PATTERNS) {
      if (pattern.regex.test(entry.text)) {
        findings.push({
          code: pattern.code,
          severity: "error",
          domain,
          field: entry.path,
          message: `Detected potential ${pattern.label} inside public content field "${entry.path}".`,
          isLaunchBlocker: true,
        });
      }
    }
  }

  return findings;
}

export interface ValidateContentOptions {
  readonly publicRoot?: string;
  readonly checkDiskFiles?: boolean;
  readonly productionSiteUrl?: string;
}

/**
 * Deterministic full-portfolio content, cross-registry, asset, and security validator
 * (Phase 9.5 Sections 21, 30, 36, 40).
 *
 * - Distinguishes critical `errors` (broken schemas, duplicate IDs, dangling references, missing
 *   referenced files, unsafe URLs, exposed secrets) from `warnings` (remaining demo assets,
 *   draft resume, unconfigured public email/socials, unconfigured production domain).
 * - Never makes network requests so build/CI checks stay deterministic.
 */
export function validatePortfolioContentBundle(
  bundle: PortfolioContentBundle,
  options: ValidateContentOptions = {}
): ContentValidationReport {
  const publicRoot = options.publicRoot ?? path.join(process.cwd(), "public");
  const checkDiskFiles = options.checkDiskFiles ?? true;
  const issues: ContentValidationIssue[] = [];

  // 1. Profile & Availability schemas
  const profileParsed = profileContentSchema.safeParse(bundle.profile);
  if (!profileParsed.success) {
    pushZodIssues(issues, "profile", "personal-profile", profileParsed.error);
  }

  const availabilityParsed = availabilityContentSchema.safeParse(bundle.availability);
  if (!availabilityParsed.success) {
    pushZodIssues(issues, "availability", "availability", availabilityParsed.error);
  }

  // 2. Assets schema, duplicates, projectSlug refs, and disk file existence
  const assetList = Object.values(bundle.assets);
  const assetIds = new Set<string>(Object.keys(bundle.assets));
  const projectSlugs = new Set<string>(bundle.projects.map((p) => p.slug));
  const projectIds = new Set<string>(bundle.projects.map((p) => p.id));
  const knownTechIds = new Set<string>([
    ...Object.keys(TECHNOLOGIES),
    ...bundle.skills.map((s) => s.id),
  ]);

  let demoAssetsRemaining = 0;
  let realAssetsDetected = 0;

  for (const [key, asset] of Object.entries(bundle.assets)) {
    if (key !== asset.id) {
      issues.push({
        code: "ASSETS_KEY_MISMATCH",
        severity: "error",
        domain: "assets",
        id: key,
        field: "id",
        message: `Asset map key "${key}" does not match record id "${asset.id}".`,
        isLaunchBlocker: true,
      });
    }

    const parsed = assetRecordSchema.safeParse(asset);
    if (!parsed.success) {
      pushZodIssues(issues, "assets", asset.id, parsed.error);
    }

    if (asset.category === "project" && asset.projectSlug && !projectSlugs.has(asset.projectSlug)) {
      issues.push({
        code: "ASSETS_UNKNOWN_PROJECT_SLUG",
        severity: "error",
        domain: "assets",
        id: asset.id,
        field: "projectSlug",
        message: `Asset "${asset.id}" references unknown project slug "${asset.projectSlug}".`,
        isLaunchBlocker: true,
      });
    }

    let hasRealOnDisk = false;
    if (checkDiskFiles) {
      const srcDisk = path.join(publicRoot, asset.src.replace(/^\//, ""));
      if (!fs.existsSync(srcDisk)) {
        issues.push({
          code: "ASSETS_MISSING_FILE",
          severity: "error",
          domain: "assets",
          id: asset.id,
          field: "src",
          message: `Referenced asset file "${asset.src}" does not exist on disk at ${srcDisk}.`,
          isLaunchBlocker: true,
        });
      }

      const realDisk = path.join(publicRoot, asset.realSrc.replace(/^\//, ""));
      hasRealOnDisk =
        demoAssetConfig.preferRealAssets &&
        (fs.statSync(realDisk, { throwIfNoEntry: false })?.isFile() ?? false);
    }

    if (hasApprovedPortfolioAsset(asset, hasRealOnDisk)) {
      realAssetsDetected += 1;
    } else if (asset.isDemo || !asset.approvedForPublication) {
      demoAssetsRemaining += 1;
    }
  }

  if (demoAssetsRemaining > 0) {
    issues.push({
      code: "ASSETS_DEMO_REMAINING",
      severity: "warning",
      domain: "assets",
      message: `${demoAssetsRemaining} of ${assetList.length} portfolio assets still await approved replacements. Review permission and approve each matching file in src/config/assets.ts.`,
      isLaunchBlocker: true,
    });
  }

  // 3. Projects schema, duplicates, cross-references, and minimum published check
  checkUniqueKeys(issues, "projects", bundle.projects);
  for (const project of bundle.projects) {
    const parsed = projectContentSchema.safeParse(project);
    if (!parsed.success) {
      pushZodIssues(issues, "projects", project.id, parsed.error);
    }

    for (const relatedSlug of project.relatedSlugs ?? []) {
      if (relatedSlug === project.slug) {
        issues.push({
          code: "PROJECTS_SELF_REFERENCE",
          severity: "error",
          domain: "projects",
          id: project.id,
          field: "relatedSlugs",
          message: `Project "${project.slug}" cannot reference itself in relatedSlugs.`,
          isLaunchBlocker: true,
        });
      } else if (!projectSlugs.has(relatedSlug)) {
        issues.push({
          code: "PROJECTS_UNKNOWN_RELATED_SLUG",
          severity: "error",
          domain: "projects",
          id: project.id,
          field: "relatedSlugs",
          message: `Project "${project.slug}" references unknown relatedSlug "${relatedSlug}".`,
          isLaunchBlocker: true,
        });
      }
    }
  }

  const publishedProjects = bundle.projects.filter((p) => p.published);
  const featuredProjects = publishedProjects.filter((p) => p.featured);
  if (publishedProjects.length === 0) {
    issues.push({
      code: "PROJECTS_NONE_PUBLISHED",
      severity: "error",
      domain: "projects",
      message: "At least one published project is required for the portfolio.",
      isLaunchBlocker: true,
    });
  }

  // 4. Experience & Organizations
  checkUniqueKeys(issues, "experience", bundle.experiences);
  const orgIds = new Set(bundle.organizations.map((org) => org.id));
  for (const exp of bundle.experiences) {
    const parsed = experienceContentSchema.safeParse(exp);
    if (!parsed.success) {
      pushZodIssues(issues, "experience", exp.id, parsed.error);
    }
    if (!orgIds.has(exp.organizationId)) {
      issues.push({
        code: "EXPERIENCE_UNKNOWN_ORGANIZATION",
        severity: "error",
        domain: "experience",
        id: exp.id,
        field: "organizationId",
        message: `Experience "${exp.id}" references unknown organizationId "${exp.organizationId}".`,
        isLaunchBlocker: true,
      });
    }
  }
  const publishedExperience = bundle.experiences.filter(
    (e) =>
      e.published &&
      e.contentStatus === "verified" &&
      (e.publicationState === undefined || e.publicationState === "published")
  );
  if (publishedExperience.length === 0) {
    issues.push({
      code: "EXPERIENCE_AWAITING_OWNER_DATA",
      severity: "warning",
      domain: "experience",
      message:
        "No verified professional experience entries are published yet in src/data/experience.ts.",
      isLaunchBlocker: false,
    });
  }

  // 5. Education & Institutions
  checkUniqueKeys(issues, "education", bundle.education);
  const institutionIds = new Set(bundle.institutions.map((i) => i.id));
  for (const edu of bundle.education) {
    const parsed = educationContentSchema.safeParse(edu);
    if (!parsed.success) {
      pushZodIssues(issues, "education", edu.id, parsed.error);
    }
    if (!institutionIds.has(edu.institutionId)) {
      issues.push({
        code: "EDUCATION_UNKNOWN_INSTITUTION",
        severity: "error",
        domain: "education",
        id: edu.id,
        field: "institutionId",
        message: `Education record "${edu.id}" references unknown institutionId "${edu.institutionId}".`,
        isLaunchBlocker: true,
      });
    }
  }

  // 6. Certifications
  checkUniqueKeys(issues, "certifications", bundle.certifications);
  for (const cert of bundle.certifications) {
    const parsed = certificationContentSchema.safeParse(cert);
    if (!parsed.success) {
      pushZodIssues(issues, "certifications", cert.id, parsed.error);
    }
  }

  // 7. Skills / Technologies
  checkUniqueKeys(issues, "skills", bundle.skills);
  for (const skill of bundle.skills) {
    const parsed = skillContentSchema.safeParse(skill);
    if (!parsed.success) {
      pushZodIssues(issues, "skills", skill.id, parsed.error);
    }
  }
  const publishedSkills = bundle.skills.filter(
    (s) => s.published && s.approvalStatus === "published"
  );
  if (publishedSkills.length === 0) {
    issues.push({
      code: "SKILLS_AWAITING_OWNER_APPROVAL",
      severity: "warning",
      domain: "skills",
      message:
        "Zero owner-approved skills are published in src/data/technologies.ts (Skills explorer currently renders graceful fallback).",
      isLaunchBlocker: false,
    });
  }

  // 8. Services & cross-references
  checkUniqueKeys(issues, "services", bundle.services);
  for (const service of bundle.services) {
    const parsed = serviceContentSchema.safeParse(service);
    if (!parsed.success) {
      pushZodIssues(issues, "services", service.id, parsed.error);
    }
    for (const refProjectId of service.relatedProjectIds ?? []) {
      if (!projectIds.has(refProjectId) && !projectSlugs.has(refProjectId)) {
        issues.push({
          code: "SERVICES_UNKNOWN_PROJECT_REF",
          severity: "error",
          domain: "services",
          id: service.id,
          field: "relatedProjectIds",
          message: `Service "${service.id}" references unknown project "${refProjectId}".`,
          isLaunchBlocker: true,
        });
      }
    }
    for (const refTechId of service.relatedTechnologyIds ?? []) {
      if (!knownTechIds.has(refTechId)) {
        issues.push({
          code: "SERVICES_UNKNOWN_TECH_REF",
          severity: "error",
          domain: "services",
          id: service.id,
          field: "relatedTechnologyIds",
          message: `Service "${service.id}" references unknown technology "${refTechId}".`,
          isLaunchBlocker: true,
        });
      }
    }
  }
  const publishedServices = bundle.services.filter((s) => s.publicationStatus === "published");
  if (publishedServices.length === 0) {
    issues.push({
      code: "SERVICES_AWAITING_OWNER_APPROVAL",
      severity: "warning",
      domain: "services",
      message:
        "All candidate services in src/data/services.ts remain pending-approval until Sumit Thakur confirms commercial offerings.",
      isLaunchBlocker: false,
    });
  }

  // 9. Testimonials
  checkUniqueKeys(issues, "testimonials", bundle.testimonials);
  for (const item of bundle.testimonials) {
    const parsed = testimonialContentSchema.safeParse(item);
    if (!parsed.success) {
      pushZodIssues(issues, "testimonials", item.id, parsed.error);
    }
    if (
      item.status === "published" &&
      (!item.publicationPermission || !item.approvedForPublication)
    ) {
      issues.push({
        code: "TESTIMONIALS_MISSING_PERMISSION",
        severity: "error",
        domain: "testimonials",
        id: item.id,
        message: `Published testimonial "${item.id}" must have both publicationPermission and approvedForPublication set to true.`,
        isLaunchBlocker: true,
      });
    }
    if (item.relatedProjectSlug && !projectSlugs.has(item.relatedProjectSlug)) {
      issues.push({
        code: "TESTIMONIALS_UNKNOWN_PROJECT",
        severity: "error",
        domain: "testimonials",
        id: item.id,
        field: "relatedProjectSlug",
        message: `Testimonial "${item.id}" references unknown project slug "${item.relatedProjectSlug}".`,
        isLaunchBlocker: true,
      });
    }
    if (item.portraitAssetId && !assetIds.has(item.portraitAssetId)) {
      issues.push({
        code: "TESTIMONIALS_UNKNOWN_ASSET",
        severity: "error",
        domain: "testimonials",
        id: item.id,
        field: "portraitAssetId",
        message: `Testimonial "${item.id}" references unknown portraitAssetId "${item.portraitAssetId}".`,
        isLaunchBlocker: true,
      });
    }
  }

  // 10. Resume configuration & PDF disk check
  const resumeParsed = resumeContentSchema.safeParse(bundle.resume);
  if (!resumeParsed.success) {
    pushZodIssues(issues, "resume", "resume-config", resumeParsed.error);
  }
  for (const slug of bundle.resume.visibility.featuredProjectSlugs ?? []) {
    if (!projectSlugs.has(slug)) {
      issues.push({
        code: "RESUME_UNKNOWN_FEATURED_PROJECT",
        severity: "error",
        domain: "resume",
        field: "visibility.featuredProjectSlugs",
        message: `Resume featuredProjectSlugs contains unknown project slug "${slug}".`,
        isLaunchBlocker: true,
      });
    }
  }
  if (checkDiskFiles && bundle.resume.visibility.showDownloadCv) {
    const pdfDiskPath = path.join(publicRoot, bundle.resume.document.filePath.replace(/^\//, ""));
    if (!fs.existsSync(pdfDiskPath)) {
      issues.push({
        code: "RESUME_MISSING_PDF",
        severity: "error",
        domain: "resume",
        field: "document.filePath",
        message: `Configured resume PDF "${bundle.resume.document.filePath}" does not exist on disk.`,
        isLaunchBlocker: true,
      });
    }
  }
  if (bundle.resume.document.status === "draft") {
    issues.push({
      code: "RESUME_STILL_DRAFT",
      severity: "warning",
      domain: "resume",
      message:
        "Resume PDF is still marked 'draft'. Replace public/resume/sumit-thakur-resume.pdf and verify siteConfig.resume.pdfPath before launch.",
      isLaunchBlocker: true,
    });
  }

  // 11. Navigation routes
  checkUniqueKeys(issues, "navigation", bundle.navigation);
  for (const navItem of bundle.navigation) {
    const parsed = navigationItemSchema.safeParse(navItem);
    if (!parsed.success) {
      pushZodIssues(issues, "navigation", navItem.id, parsed.error);
    }
    if (!KNOWN_PUBLIC_ROUTES.has(navItem.href)) {
      issues.push({
        code: "NAVIGATION_UNKNOWN_ROUTE",
        severity: "error",
        domain: "navigation",
        id: navItem.id,
        field: "href",
        message: `Navigation item "${navItem.id}" points to unrecognized internal route "${navItem.href}".`,
        isLaunchBlocker: true,
      });
    }
  }

  // 12. Playground Experiments
  checkUniqueKeys(issues, "experiments", bundle.experiments);
  for (const exp of bundle.experiments) {
    const parsed = experimentContentSchema.safeParse(exp);
    if (!parsed.success) {
      pushZodIssues(issues, "experiments", exp.id, parsed.error);
    }
    if (exp.previewAssetId && !assetIds.has(exp.previewAssetId)) {
      issues.push({
        code: "EXPERIMENTS_UNKNOWN_PREVIEW_ASSET",
        severity: "error",
        domain: "experiments",
        id: exp.id,
        field: "previewAssetId",
        message: `Experiment "${exp.id}" references unknown previewAssetId "${exp.previewAssetId}".`,
        isLaunchBlocker: true,
      });
    }
  }

  // 13. Public Contact, Socials, and Production Domain Launch Checks
  const verifiedSocials = bundle.profile.socialLinks.filter(
    (s) => s.status === "verified" && Boolean(s.href)
  );
  if (bundle.site.contact.email.status !== "verified" || !bundle.site.contact.email.value) {
    issues.push({
      code: "CONTACT_EMAIL_UNCONFIGURED",
      severity: "warning",
      domain: "profile",
      field: "site.contact.email",
      message:
        "Public contact email is not verified yet in src/config/site.ts (direct mailto/copy actions stay hidden).",
      isLaunchBlocker: true,
    });
  }
  if (verifiedSocials.length === 0) {
    issues.push({
      code: "SOCIALS_UNCONFIGURED",
      severity: "warning",
      domain: "socials",
      message:
        "Zero verified public social profiles (GitHub/LinkedIn) are configured in src/config/site.ts.",
      isLaunchBlocker: true,
    });
  }

  const productionOriginOk = isProductionOriginConfigured(
    options.productionSiteUrl ?? bundle.seo.siteUrl
  );
  if (!productionOriginOk) {
    issues.push({
      code: "SEO_PRODUCTION_ORIGIN_UNCONFIGURED",
      severity: "warning",
      domain: "seo",
      field: "NEXT_PUBLIC_SITE_URL",
      message:
        "NEXT_PUBLIC_SITE_URL is not configured to a production HTTPS origin (canonicals/sitemap currently use fallback origin).",
      isLaunchBlocker: true,
    });
  }

  // 14. Security & Publication Safety Scan (zero secrets or internal localhost URLs in public data)
  issues.push(
    ...scanPublicContentForLeaks({
      profile: bundle.profile,
      availability: bundle.availability,
      projects: bundle.projects,
      experiences: bundle.experiences,
      education: bundle.education,
      certifications: bundle.certifications,
      skills: bundle.skills,
      services: bundle.services,
      testimonials: bundle.testimonials,
      resume: bundle.resume,
      navigation: bundle.navigation,
      experiments: bundle.experiments,
    })
  );

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const launchBlockers = issues.filter((i) => i.isLaunchBlocker);

  return {
    valid: errors.length === 0,
    launchReady: errors.length === 0 && launchBlockers.length === 0,
    errors,
    warnings,
    stats: {
      publishedProjects: publishedProjects.length,
      featuredProjects: featuredProjects.length,
      draftProjects: bundle.projects.length - publishedProjects.length,
      totalAssets: assetList.length,
      demoAssetsRemaining,
      realAssetsDetected,
      publishedExperience: publishedExperience.length,
      publishedEducation: bundle.education.filter((e) => e.published && e.approvedForPublication)
        .length,
      publishedCertifications: bundle.certifications.filter(
        (c) => c.published && c.approvedForPublication
      ).length,
      publishedSkills: publishedSkills.length,
      publishedServices: publishedServices.length,
      publishedTestimonials: bundle.testimonials.filter(
        (t) => t.status === "published" && t.publicationPermission && t.approvedForPublication
      ).length,
      verifiedSocials: verifiedSocials.length,
      enabledExperiments: bundle.experiments.filter((e) => e.enabled).length,
    },
  };
}
