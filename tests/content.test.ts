import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  buildContentCompletenessReport,
  createLocalContentProvider,
  filterApprovedTestimonials,
  focalPointSchema,
  getApprovedAsset,
  getEnabledExperiments,
  getPublicNavigation,
  getPublicSocialLinks,
  scanPublicContentForLeaks,
  validatePortfolioContentBundle,
} from "@/lib/content";
import {
  getApprovedTestimonials,
  getLivePortfolioContentBundle,
  localContentProvider,
  validateLivePortfolioContent,
} from "@/lib/content/server";
import type { PortfolioContentBundle } from "@/lib/content/types";
import { defineProject } from "@/lib/projects/defineProject";

test("Live repository content passes all Zod schemas, cross-refs, asset disk checks, and security scans with 0 critical errors", () => {
  const report = validateLivePortfolioContent({ checkDiskFiles: true });

  assert.equal(
    report.valid,
    true,
    `Expected 0 critical content errors, got: ${report.errors.map((e) => `${e.code}: ${e.message}`).join("; ")}`
  );
  assert.equal(report.errors.length, 0);
  assert.equal(report.stats.publishedProjects, 6);
  assert.equal(report.stats.totalAssets, 35);
  assert.equal(report.stats.publishedEducation, 1);
  assert.equal(report.stats.publishedTestimonials, getApprovedTestimonials().length);
  assert.equal(report.stats.enabledExperiments, 5);
  assert.equal(
    report.launchReady,
    report.warnings.every((warning) => !warning.isLaunchBlocker)
  );
});

test("Launch validation accepts approved content and requires explicit approval for a replacement file", (t) => {
  const base = getLivePortfolioContentBundle();
  const approved: PortfolioContentBundle = {
    ...base,
    assets: Object.fromEntries(
      Object.values(base.assets).map((asset) => [
        asset.id,
        { ...asset, isDemo: false, approvedForPublication: true },
      ])
    ) as PortfolioContentBundle["assets"],
    site: {
      ...base.site,
      contact: { ...base.site.contact, email: { status: "verified", value: "qa@example.com" } },
    },
    profile: {
      ...base.profile,
      socialLinks: [
        {
          id: "github",
          label: "GitHub",
          href: "https://example.com/qa",
          handle: null,
          status: "verified",
        },
      ],
    },
    resume: { ...base.resume, document: { ...base.resume.document, status: "approved" } },
    testimonials: [],
  };
  const options = { checkDiskFiles: false, productionSiteUrl: "https://portfolio.example.com" };
  const readyReport = validatePortfolioContentBundle(approved, options);
  assert.deepEqual(readyReport.errors, []);
  assert.equal(readyReport.launchReady, true);
  assert.equal(buildContentCompletenessReport(approved, options).launchBlockerCount, 0);

  const awaitingReview: PortfolioContentBundle = {
    ...approved,
    assets: {
      ...approved.assets,
      "hero-portrait": {
        ...approved.assets["hero-portrait"],
        isDemo: true,
        approvedForPublication: false,
      },
    },
    resume: { ...approved.resume, document: { ...approved.resume.document, status: "draft" } },
  };
  const report = validatePortfolioContentBundle(awaitingReview, options);
  assert.equal(report.launchReady, false);
  assert.ok(report.warnings.some((w) => w.code === "ASSETS_DEMO_REMAINING" && w.isLaunchBlocker));
  assert.ok(report.warnings.some((w) => w.code === "RESUME_STILL_DRAFT" && w.isLaunchBlocker));

  const completeness = buildContentCompletenessReport(awaitingReview, options);

  assert.ok(completeness.items.length >= 15);
  assert.ok(completeness.counts.approved >= 2);
  assert.equal(completeness.launchBlockerCount, 2);

  const profileItem = completeness.items.find((item) => item.id === "profile-identity");
  assert.equal(profileItem?.status, "approved");

  const portraitItem = completeness.items.find((item) => item.id === "personal-images");
  assert.equal(portraitItem?.status, "demo");
  assert.equal(portraitItem?.launchBlocker, true);

  const publicRoot = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-asset-review-"));
  t.after(() => fs.rmSync(publicRoot, { recursive: true, force: true }));
  const portrait = awaitingReview.assets["hero-portrait"];
  const replacementPath = path.join(publicRoot, portrait.realSrc);
  fs.mkdirSync(path.dirname(replacementPath), { recursive: true });
  fs.writeFileSync(replacementPath, "test fixture");
  const withDisk = { ...options, publicRoot, checkDiskFiles: true };
  assert.equal(buildContentCompletenessReport(awaitingReview, withDisk).launchBlockerCount, 2);
  const withApprovedPortrait = {
    ...awaitingReview,
    assets: {
      ...awaitingReview.assets,
      "hero-portrait": { ...portrait, approvedForPublication: true },
    },
  };
  assert.equal(
    buildContentCompletenessReport(withApprovedPortrait, withDisk).launchBlockerCount,
    1
  );

  const testimonialsItem = completeness.items.find((item) => item.id === "testimonials");
  assert.equal(testimonialsItem?.status, "not-applicable");
  assert.equal(testimonialsItem?.launchBlocker, false);
});

test("Asset and social selectors honor publication flags and validate focal points", () => {
  assert.equal(focalPointSchema.safeParse("50% 16%").success, true);
  assert.equal(focalPointSchema.safeParse("center top").success, true);
  assert.equal(focalPointSchema.safeParse("invalid-crop").success, false);

  const hero = getApprovedAsset("hero-portrait", { allowDemo: true });
  assert.equal(
    getApprovedAsset("hero-portrait", { allowDemo: false }),
    hero?.approvedForPublication && !hero.isDemo ? hero : null
  );
  const { profile } = getLivePortfolioContentBundle();
  assert.deepEqual(
    getPublicSocialLinks({
      ...profile,
      socialLinks: [
        {
          id: "github",
          label: "GitHub",
          href: "https://example.com/qa",
          handle: null,
          status: "draft",
        },
      ],
    }),
    []
  );
  assert.ok(getPublicNavigation().length >= 8);
  assert.equal(getEnabledExperiments().length, 5);
  assert.equal(
    getEnabledExperiments().find((e) => e.id === "image-distortion")?.previewAssetId,
    "staffsphere-cover"
  );
});

test("Cross-registry validation rejects broken references, duplicate IDs, unsafe URLs, and missing testimonial permissions", () => {
  const base = getLivePortfolioContentBundle();

  const brokenBundle: PortfolioContentBundle = {
    ...base,
    projects: [
      ...base.projects,
      defineProject({
        id: "staffsphere", // duplicate ID
        slug: "broken-project",
        title: "Broken Project",
        summary: "Tests duplicate ID, self-reference, unknown related slug, and unsafe URL.",
        primaryCategory: "Full-Stack Engineering",
        categories: ["full-stack"],
        projectType: "Web Application",
        featured: false,
        published: true,
        displayOrder: 99,
        status: "unknown",
        caseStudyStatus: "draft",
        links: {
          live: { label: "Broken", url: "javascript:alert(1)", type: "live", visibility: "public" },
        },
        relatedSlugs: ["broken-project", "does-not-exist"],
      }),
    ],
    testimonials: [
      {
        id: "unapproved-quote",
        authorName: "Test Author",
        organization: "Test Org",
        role: "CTO",
        relationship: "Client",
        quote: "A quote published without written permission should fail validation.",
        relatedProjectSlug: "nonexistent-slug",
        portraitAssetId: "nonexistent-asset" as never,
        publicationPermission: false,
        approvedForPublication: true,
        status: "published",
        displayOrder: 1,
      },
    ],
  };

  const report = validatePortfolioContentBundle(brokenBundle, { checkDiskFiles: false });
  assert.equal(report.valid, false);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has("PROJECTS_DUPLICATE_ID"));
  assert.ok(codes.has("PROJECTS_SCHEMA_INVALID"));
  assert.ok(codes.has("PROJECTS_SELF_REFERENCE"));
  assert.ok(codes.has("PROJECTS_UNKNOWN_RELATED_SLUG"));
  assert.ok(codes.has("TESTIMONIALS_MISSING_PERMISSION"));
  assert.ok(codes.has("TESTIMONIALS_UNKNOWN_PROJECT"));
  assert.ok(codes.has("TESTIMONIALS_UNKNOWN_ASSET"));

  // Selector strictly excludes testimonials lacking written permission
  assert.equal(filterApprovedTestimonials(brokenBundle.testimonials).length, 0);
});

test("Security publication scanner detects accidental credentials and localhost URLs while ignoring private editorial notes", () => {
  const leaked = scanPublicContentForLeaks({
    summary: "Contact key re_1234567890abcdefghij and staging http://localhost:3000/admin",
    privateNotes: "Server-only note mentioning http://localhost:3000 should be skipped",
  });

  const codes = new Set(leaked.map((issue) => issue.code));
  assert.ok(codes.has("SECRET_RESEND_KEY"));
  assert.ok(codes.has("INTERNAL_LOCALHOST_URL"));
  assert.equal(
    leaked.some((issue) => issue.field?.includes("privateNotes")),
    false
  );
});

test("Read-only future CMS adapter boundary provides deterministic typed portfolio access", async () => {
  assert.equal(localContentProvider.providerId, "local-ts");
  assert.equal(localContentProvider.readOnly, true);

  const projects = await localContentProvider.getPublishedProjects();
  assert.equal(projects.length, 6);
  const staffsphere = await localContentProvider.getProjectBySlug("staffsphere");
  assert.equal(staffsphere?.title, "StaffSphere");
  assert.equal(await localContentProvider.getProjectBySlug("unknown-slug"), null);
  assert.deepEqual(await localContentProvider.getApprovedTestimonials(), getApprovedTestimonials());

  // Custom read-only provider wrapper works identically with synthetic bundles
  const syntheticProvider = createLocalContentProvider(() => getLivePortfolioContentBundle());
  assert.equal((await syntheticProvider.getPublishedProjects()).length, 6);
});

test("Responsive content variation stress test (Section 38): long titles, multiple roles, empty lists, and large galleries validate cleanly", () => {
  const base = getLivePortfolioContentBundle();
  const sampleImg = base.projects[0]?.assets.cover;
  const largeGallery = sampleImg ? Array.from({ length: 12 }, () => sampleImg) : [];

  const longTitleProject = defineProject({
    id: "enterprise-multi-region-observability-automation-platform",
    slug: "enterprise-multi-region-observability-automation-platform",
    title:
      "Enterprise Multi-Region Telemetry, Incident Automation & Distributed Workflow Orchestration Platform",
    summary:
      "Stress-test entry verifying long project titles, extended summaries, and 12-item media galleries remain structurally valid without fixed character-count assumptions.",
    primaryCategory: "Enterprise SaaS",
    categories: ["full-stack", "ai-automation", "digital-products"],
    projectType: "Enterprise Distributed Web Platform",
    featured: false,
    published: true,
    displayOrder: 7,
    status: "completed",
    caseStudyStatus: "partial",
    assets: {
      gallery: largeGallery,
    },
  });

  const stressBundle: PortfolioContentBundle = {
    ...base,
    profile: {
      ...base.profile,
      professionalTitle:
        "Principal Full-Stack Software Engineer, Creative Web Developer & AI Workflow Systems Architect",
      portrait: null,
    },
    organizations: [
      {
        id: "very-long-org",
        slug: "very-long-org",
        name: "International Distributed Cloud Infrastructure & Applied Artificial Intelligence Engineering Systems Ltd.",
        contentStatus: "verified",
        published: true,
      },
    ],
    experiences: Array.from({ length: 4 }, (_, idx) => ({
      id: `exp-stress-${idx + 1}`,
      slug: `exp-stress-${idx + 1}`,
      organizationId: "very-long-org",
      roleTitle: `Senior Full-Stack & Creative Platform Engineer — Track ${idx + 1}`,
      period: {
        startDate: `202${idx + 1}-01`,
        endDate: `202${idx + 1}-12`,
        isCurrent: false as const,
        datePrecision: "month" as const,
      },
      employmentType: idx % 2 === 0 ? "full-time" : "contract",
      location: "Delhi NCR, India",
      summary:
        "Engineered resilient multi-tenant web interfaces, typed server APIs, and automated observability workflows.",
      responsibilities: [
        {
          text: "Architected responsive React and TypeScript interfaces supporting variable-length editorial content.",
          contentStatus: "verified" as const,
          published: true,
        },
      ],
      contentStatus: "verified" as const,
      publicationState: "published" as const,
      published: true,
      displayOrder: idx + 1,
    })),
    certifications: [],
    testimonials: [],
    projects: [...base.projects, longTitleProject],
  };

  const report = validatePortfolioContentBundle(stressBundle, { checkDiskFiles: false });
  assert.equal(
    report.valid,
    true,
    `Stress bundle failed validation: ${report.errors.map((e) => `${e.code}: ${e.message}`).join("; ")}`
  );
  assert.equal(report.stats.publishedProjects, 7);
  assert.equal(report.stats.publishedExperience, 4);
  assert.equal(report.stats.publishedCertifications, 0);

  const completeness = buildContentCompletenessReport(stressBundle, { checkDiskFiles: false });
  assert.equal(completeness.items.find((i) => i.id === "experience")?.status, "approved");
});
