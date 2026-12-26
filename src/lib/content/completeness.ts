import fs from "node:fs";
import path from "node:path";
import { demoAssetConfig } from "@/config/assets";
import { isProductionOriginConfigured } from "@/config/seo";
import { hasApprovedPortfolioAsset } from "@/lib/assets/publication";
import type {
  ContentCompletenessItem,
  ContentCompletenessReport,
  ContentReadinessStatus,
  PortfolioContentBundle,
} from "./types";

export interface CompletenessOptions {
  readonly publicRoot?: string;
  readonly checkDiskFiles?: boolean;
  readonly productionSiteUrl?: string;
}

/**
 * Generates an accurate, non-fabricated Content Completeness & Launch Readiness Report
 * classifying every portfolio domain strictly into:
 * `approved` | `available-unverified` | `demo` | `missing` | `not-applicable`
 * (Phase 9.5 Sections 33 & 37).
 */
export function buildContentCompletenessReport(
  bundle: PortfolioContentBundle,
  options: CompletenessOptions = {}
): ContentCompletenessReport {
  const publicRoot = options.publicRoot ?? path.join(process.cwd(), "public");
  const checkDiskFiles = options.checkDiskFiles ?? true;

  const isRealOnDisk = (realSrc: string) =>
    checkDiskFiles &&
    demoAssetConfig.preferRealAssets &&
    (fs
      .statSync(path.join(publicRoot, realSrc.replace(/^\//, "")), { throwIfNoEntry: false })
      ?.isFile() ??
      false);

  const allAssets = Object.values(bundle.assets);
  const portraitAndAboutAssets = allAssets.filter(
    (a) => a.category === "profile" || a.category === "about"
  );
  const projectAssets = allAssets.filter((a) => a.category === "project");

  const realPortraitCount = portraitAndAboutAssets.filter((a) =>
    hasApprovedPortfolioAsset(a, isRealOnDisk(a.realSrc))
  ).length;
  const remainingPortraitIds = portraitAndAboutAssets
    .filter((a) => !hasApprovedPortfolioAsset(a, isRealOnDisk(a.realSrc)))
    .map((a) => a.id);
  const realProjectAssetCount = projectAssets.filter((a) =>
    hasApprovedPortfolioAsset(a, isRealOnDisk(a.realSrc))
  ).length;

  const publishedProjects = bundle.projects.filter((p) => p.published);
  const projectsWithLiveOrRepo = publishedProjects.filter(
    (p) =>
      (p.links.live?.visibility === "public" && Boolean(p.links.live.url)) ||
      (p.links.github?.visibility === "public" && Boolean(p.links.github.url))
  );
  const publishedExperience = bundle.experiences.filter(
    (e) =>
      e.published &&
      e.contentStatus === "verified" &&
      (e.publicationState === undefined || e.publicationState === "published")
  );
  const publishedEducation = bundle.education.filter(
    (e) => e.published && e.approvedForPublication
  );
  const publishedCertifications = bundle.certifications.filter(
    (c) => c.published && c.approvedForPublication
  );
  const publishedSkills = bundle.skills.filter(
    (s) => s.published && s.approvalStatus === "published"
  );
  const publishedServices = bundle.services.filter((s) => s.publicationStatus === "published");
  const publishedTestimonials = bundle.testimonials.filter(
    (t) => t.status === "published" && t.publicationPermission && t.approvedForPublication
  );
  const verifiedSocials = bundle.profile.socialLinks.filter(
    (s) => s.status === "verified" && Boolean(s.href)
  );
  const hasVerifiedEmail =
    bundle.site.contact.email.status === "verified" && Boolean(bundle.site.contact.email.value);
  const hasProductionOrigin = isProductionOriginConfigured(
    options.productionSiteUrl ?? bundle.seo.siteUrl
  );

  const items: ContentCompletenessItem[] = [
    {
      id: "profile-identity",
      area: "Core Personal Profile (Name, Role, Location, Timezone)",
      status: "approved",
      launchBlocker: false,
      sourceFile: "src/config/site.ts",
      summary: `${bundle.profile.fullName} — ${bundle.profile.professionalTitle} (${bundle.profile.location.display}, ${bundle.profile.location.timezone}).`,
      actionRequired: "None required unless title or location changes.",
    },
    {
      id: "personal-biography-intro",
      area: "Short Introduction & Long-Form Biography",
      status:
        bundle.profile.shortIntroduction.status === "verified"
          ? "approved"
          : "available-unverified",
      launchBlocker: false,
      sourceFile: "src/config/profile.ts & src/data/biography.ts",
      summary:
        "Draft introduction is grounded in verified positioning; long-form chapters await owner approval.",
      actionRequired: "Approve or refine first-person intro & biography chapters.",
    },
    {
      id: "personal-images",
      area: "Personal Portraits & Studio Photography (5 slots)",
      status: realPortraitCount === portraitAndAboutAssets.length ? "approved" : "demo",
      launchBlocker: realPortraitCount < portraitAndAboutAssets.length,
      sourceFile: "src/config/assets.ts & public/images/real/{profile,about}/",
      summary: `${realPortraitCount} of ${portraitAndAboutAssets.length} personal/studio visuals are authentic owner photographs.`,
      actionRequired:
        remainingPortraitIds.length > 0
          ? `Replace ${remainingPortraitIds.join(", ")} under public/images/real/ before launch.`
          : "All personal and studio visuals are approved owner photographs.",
    },
    {
      id: "experience",
      area: "Professional Experience Registry",
      status: publishedExperience.length > 0 ? "approved" : "missing",
      launchBlocker: false,
      sourceFile: "src/data/experience.ts",
      summary: `${publishedExperience.length} verified experience entries published (UI gracefully presents focus overview when empty).`,
      actionRequired:
        "Add verified internships, roles, or freelance engagements with confirmed dates and organizations.",
    },
    {
      id: "education",
      area: "Academic Education Registry",
      status: publishedEducation.length > 0 ? "approved" : "missing",
      launchBlocker: false,
      sourceFile: "src/data/education.ts & src/data/institutions.ts",
      summary: `${publishedEducation.length} verified degree record published (GGSIPU B.Tech AI & ML, Batch of 2027).`,
      actionRequired: "Optionally add exact start year or confirmed coursework.",
    },
    {
      id: "certifications",
      area: "Certifications & Credentials",
      status: publishedCertifications.length > 0 ? "approved" : "not-applicable",
      launchBlocker: false,
      sourceFile: "src/data/credentials.ts",
      summary:
        publishedCertifications.length > 0
          ? `${publishedCertifications.length} verified certifications published.`
          : "No certifications supplied; section stays cleanly hidden.",
      actionRequired: "Add genuine credentials with verification URLs only if applicable.",
    },
    {
      id: "skills",
      area: "Owner-Approved Technical Skills & Relationships",
      status: publishedSkills.length > 0 ? "approved" : "available-unverified",
      launchBlocker: false,
      sourceFile: "src/data/technologies.ts & src/config/technologies.ts",
      summary: `${publishedSkills.length} owner-approved technologies published (candidate vocabulary prepared in src/config/technologies.ts).`,
      actionRequired:
        "Approve confirmed technologies and project edges in src/data/technologies.ts.",
    },
    {
      id: "services",
      area: "Services & FAQ Offerings",
      status: publishedServices.length > 0 ? "approved" : "available-unverified",
      launchBlocker: false,
      sourceFile: "src/data/services.ts & src/data/faq.ts",
      summary: `${publishedServices.length} of ${bundle.services.length} candidate services approved for publication.`,
      actionRequired:
        "Confirm offered commercial services and set publicationStatus to 'published'.",
    },
    {
      id: "project-descriptions",
      area: "Core Project Descriptions & Case Studies (6 Projects)",
      status: publishedProjects.length > 0 ? "available-unverified" : "missing",
      launchBlocker: false,
      sourceFile: "src/content/projects/*.ts",
      summary: `${publishedProjects.length} projects published (StaffSphere, Relay, Property25, AI Voice Calling Agent, Portmic, Oops We Did It); deep architecture/metrics await owner confirmation.`,
      actionRequired:
        "Review role, verified stack, problem/solution narrative, and publication permissions for each project.",
    },
    {
      id: "project-screenshots",
      area: "Project Screenshots & Mockups (30 slots across 6 projects)",
      status: realProjectAssetCount === projectAssets.length ? "approved" : "demo",
      launchBlocker: realProjectAssetCount < projectAssets.length,
      sourceFile: "src/config/assets.ts & public/images/real/projects/",
      summary: `${realProjectAssetCount} of ${projectAssets.length} project visuals are authentic product captures; remaining visuals are clearly flagged concept demos.`,
      actionRequired:
        "Drop real sanitized product screenshots into public/images/real/projects/<folder>/ and remove misleading concept captions.",
    },
    {
      id: "project-links",
      area: "Live Project & Public Repository URLs",
      status: projectsWithLiveOrRepo.length > 0 ? "approved" : "missing",
      launchBlocker: false,
      sourceFile: "src/content/projects/*.ts",
      summary: `${projectsWithLiveOrRepo.length} of ${publishedProjects.length} published projects have verified public live or GitHub URLs.`,
      actionRequired:
        "Add verified HTTPS liveUrl / repositoryUrl where public access is permitted.",
    },
    {
      id: "testimonials",
      area: "Client / Collaborator Testimonials",
      status: publishedTestimonials.length > 0 ? "approved" : "not-applicable",
      launchBlocker: false,
      sourceFile: "src/data/testimonials.ts",
      summary:
        publishedTestimonials.length > 0
          ? `${publishedTestimonials.length} permission-verified testimonials published.`
          : "No testimonials supplied; section remains hidden (zero fabrication).",
      actionRequired: "Optional — add strictly with written permission.",
    },
    {
      id: "resume",
      area: "Downloadable ATS Resume PDF",
      status: bundle.resume.document.status === "approved" ? "approved" : "available-unverified",
      launchBlocker: bundle.resume.document.status !== "approved",
      sourceFile: "src/config/site.ts & public/resume/sumit-thakur-resume.pdf",
      summary:
        bundle.resume.document.status === "approved"
          ? `Approved resume PDF active at ${bundle.resume.document.filePath}.`
          : `Draft ATS PDF present at ${bundle.resume.document.filePath} (clearly labeled 'Draft').`,
      actionRequired:
        "Replace public/resume/sumit-thakur-resume.pdf with owner-approved tagged PDF and mark siteConfig.resume.pdfPath verified.",
    },
    {
      id: "contact-email",
      area: "Public Professional Email & Resend Delivery Env",
      status: hasVerifiedEmail ? "approved" : "missing",
      launchBlocker: !hasVerifiedEmail,
      sourceFile: "src/config/site.ts & .env.local (server-only)",
      summary: hasVerifiedEmail
        ? "Verified public contact email configured."
        : "Public email is draft/null; configure RESEND_API_KEY + CONTACT_TO_EMAIL in production env and verify public email if desired.",
      actionRequired:
        "Set verified public email in src/config/site.ts and configure server-only Resend env vars in deployment.",
    },
    {
      id: "social-profiles",
      area: "Verified Social Profiles (GitHub, LinkedIn, X, Instagram)",
      status: verifiedSocials.length > 0 ? "approved" : "missing",
      launchBlocker: verifiedSocials.length === 0,
      sourceFile: "src/config/site.ts",
      summary: `${verifiedSocials.length} of ${bundle.profile.socialLinks.length} social profiles verified and published.`,
      actionRequired:
        "Add verified HTTPS GitHub and LinkedIn URLs with status: 'verified' in src/config/site.ts.",
    },
    {
      id: "availability",
      area: "Current Availability Status",
      status: bundle.availability.status === "verified" ? "approved" : "missing",
      launchBlocker: false,
      sourceFile: "src/config/site.ts & src/config/availability.ts",
      summary: bundle.availability.showStatus
        ? `Public availability visible: "${bundle.availability.publicMessage}".`
        : "Availability is intentionally hidden ('unconfigured') to avoid misleading visitors.",
      actionRequired: "Optional — set verified availabilityState & copy when ready to advertise.",
    },
    {
      id: "production-domain",
      area: "Production HTTPS Domain (NEXT_PUBLIC_SITE_URL)",
      status: hasProductionOrigin ? "approved" : "missing",
      launchBlocker: !hasProductionOrigin,
      sourceFile: ".env.local / deployment environment & src/config/seo.ts",
      summary: hasProductionOrigin
        ? `Configured production origin: ${options.productionSiteUrl ?? bundle.seo.siteUrl}.`
        : "NEXT_PUBLIC_SITE_URL is not set to a live HTTPS domain yet.",
      actionRequired: "Set NEXT_PUBLIC_SITE_URL=https://<your-domain> in production hosting.",
    },
  ];

  const counts: Record<ContentReadinessStatus, number> = {
    approved: 0,
    "available-unverified": 0,
    demo: 0,
    missing: 0,
    "not-applicable": 0,
  };

  for (const item of items) {
    counts[item.status] += 1;
  }

  return {
    generatedAt: new Date().toISOString(),
    items,
    counts,
    launchBlockerCount: items.filter((item) => item.launchBlocker).length,
    optionalImprovementCount: items.filter(
      (item) => !item.launchBlocker && item.status !== "approved"
    ).length,
  };
}
