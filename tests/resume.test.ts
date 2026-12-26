import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { ROUTE_NAVIGATION_APPEARANCE } from "@/config/navigation";
import { personalProfile } from "@/config/profile";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { resolveRouteTransitionTitle } from "@/lib/animations/navigation";
import { getPublishedExperiences, type ExperienceRegistry } from "@/lib/experience/registry";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import {
  buildResumeMetadata,
  buildResumeModeHref,
  buildResumeProfessionalLinks,
  buildResumeQuickSummary,
  buildResumeSkillsOverview,
  deriveResumeSections,
  formatResumeFileSize,
  isSafePublicResumePdfPath,
  mapExperiencesToResumeEntries,
  parseResumeViewMode,
  selectResumeProjects,
  selectVisibleCertifications,
  shouldIncludeResumeInSitemap,
} from "@/lib/resume/selectors";
import type { PublishedEducationRecord } from "@/types/education";
import type { VerifiedContactDetails } from "@/types/contact";
import type { ProfessionalProfile, ResumeConfiguration } from "@/types/resume";
import type { PublishedTechnology } from "@/types/technology";

describe("Resume View Mode Validation & Shareable URLs (Phase 7.4 Sections 06 & 21)", () => {
  it("validates ?view= query parameter strictly and defaults invalid values to portfolio", () => {
    assert.equal(parseResumeViewMode("recruiter", true), "recruiter");
    assert.equal(parseResumeViewMode("  RECRUITER ", true), "recruiter");
    assert.equal(parseResumeViewMode(["recruiter", "portfolio"], true), "recruiter");
    assert.equal(parseResumeViewMode("portfolio", true), "portfolio");
    assert.equal(parseResumeViewMode("unknown-mode", true), "portfolio");
    assert.equal(parseResumeViewMode("", true), "portfolio");
    assert.equal(parseResumeViewMode(undefined, true), "portfolio");
    assert.equal(parseResumeViewMode(null, true), "portfolio");
    // Respects recruiter mode visibility toggle
    assert.equal(parseResumeViewMode("recruiter", false), "portfolio");
  });

  it("constructs clean shareable resume URLs containing zero personal data", () => {
    assert.equal(buildResumeModeHref("portfolio"), "/resume");
    assert.equal(buildResumeModeHref("recruiter"), "/resume?view=recruiter");
  });

  it("integrates /resume route appearance and transition title cleanly", () => {
    assert.equal(ROUTE_NAVIGATION_APPEARANCE["/resume"], "light");
    assert.equal(resolveRouteTransitionTitle("/resume"), "Resume");
    assert.equal(resolveRouteTransitionTitle("/resume?view=recruiter"), "Resume");
  });
});

describe("Resume Zero-Fabrication Selectors & Registry Reuse (Sections 01, 05, 07–13)", () => {
  const details: VerifiedContactDetails = {
    email: null,
    phone: null,
    locationDisplay: siteConfig.location.display,
    timezone: siteConfig.location.timezone,
    availabilityStatus: "hidden",
    availabilityLabel: null,
    responseTime: null,
  };

  const sampleProfile: ProfessionalProfile = {
    fullName: siteConfig.name,
    professionalTitle: siteConfig.primaryRole,
    secondaryRoles: siteConfig.secondaryRoles,
    summary: resumeConfig.hero.summary,
    locationDisplay: siteConfig.location.display,
    timeZone: siteConfig.location.timezone,
    availabilityStatus: "unconfigured",
    availabilityLabel: null,
    preferredWorkArrangement: null,
    portrait: null,
  };

  const sampleEducation: readonly PublishedEducationRecord[] = [
    {
      id: "ggsipu-btech-aiml",
      slug: "ggsipu-btech-aiml",
      anchor: "education-ggsipu-btech-aiml",
      institution: {
        id: "ggsipu",
        slug: "ggsipu",
        name: "Guru Gobind Singh Indraprastha University",
        institutionType: "university",
        location: "Delhi NCR, India",
        logo: null,
      },
      qualification: "B.Tech in Artificial Intelligence and Machine Learning",
      qualificationType: "bachelors",
      qualificationTypeLabel: "Bachelor's Degree",
      fieldOfStudy: "Artificial Intelligence and Machine Learning",
      periodDisplay: "Batch of 2027",
      status: "in-progress",
      statusLabel: "In Progress",
      location: "Delhi NCR, India",
      gradeDisplay: null,
      academicHighlights: [],
      relevantCoursework: [],
      academicAchievements: [],
      relatedProjects: [],
      approvedExternalLinks: [],
      featured: true,
    },
  ];

  it("builds recruiter quick summary strictly from verified facts and hides unconfigured fields", () => {
    const items = buildResumeQuickSummary({
      profile: sampleProfile,
      education: sampleEducation,
      totalExperienceLabel: null,
      details,
      visibility: resumeConfig.visibility,
    });

    const ids = items.map((item) => item.id);
    assert.deepEqual(ids, ["role", "location", "domain", "education"]);
    assert.ok(!ids.includes("experience"), "Must not invent years of experience");
    assert.ok(!ids.includes("availability"), "Must hide unconfigured availability");
    assert.ok(!ids.includes("email"), "Must hide unconfigured email");
    assert.ok(!ids.includes("arrangement"), "Must hide unconfigured work arrangement");
  });

  it("maps reverse-chronological verified experiences with employment type differentiation", () => {
    const pub = { contentStatus: "verified", published: true } as const;
    const registry: ExperienceRegistry = {
      organizations: [
        { ...pub, id: "acme", name: "Acme Systems" },
        { ...pub, id: "studio", name: "Independent Studio" },
      ],
      experiences: [
        {
          ...pub,
          id: "intern-role",
          slug: "intern-role",
          organizationId: "acme",
          roleTitle: "Software Engineering Intern",
          employmentType: "internship",
          period: {
            startDate: "2025-05",
            endDate: "2025-08",
            datePrecision: "month",
            isCurrent: false,
          },
          technologyIds: ["typescript", "react"],
        },
        {
          ...pub,
          id: "freelance-role",
          slug: "freelance-role",
          organizationId: "studio",
          roleTitle: "Full-Stack Developer",
          employmentType: "freelance",
          period: { startDate: "2025-09", datePrecision: "month", isCurrent: true },
          workArrangement: "remote",
        },
      ],
      historyComplete: true,
    };

    const publishedRoles = getPublishedExperiences(registry, "2026-06");
    const entries = mapExperiencesToResumeEntries(publishedRoles);

    assert.equal(entries.length, 2);
    assert.equal(entries[0]?.id, "freelance-role");
    assert.equal(entries[0]?.employmentType, "Freelance");
    assert.equal(entries[1]?.id, "intern-role");
    assert.equal(entries[1]?.employmentType, "Internship");
    assert.deepEqual(entries[1]?.technologies, ["TypeScript", "React"]);
  });

  it("groups published skills by engineering categories without fake scores and falls back honestly", () => {
    const emptyFallback = buildResumeSkillsOverview({
      publishedTechnologies: [],
      verifiedDomains: personalProfile.professionalInterests?.value ?? [],
    });
    assert.equal(emptyFallback.mode, "verified-domains");
    assert.equal(emptyFallback.categories.length, 1);
    assert.equal(emptyFallback.categories[0]?.id, "core-domains");
    assert.ok(emptyFallback.note);

    const mockTechs: readonly PublishedTechnology[] = [
      {
        id: "react",
        slug: "react",
        name: "React",
        shortName: "RE",
        description: "UI architecture",
        categoryIds: ["frontend"],
        primaryCategoryId: "frontend",
        primaryCategoryTitle: "Frontend",
        categoryTitles: ["Frontend"],
        icon: { type: "monogram", monogram: "RE" },
        brandColor: "#61DAFB",
        officialUrl: null,
        documentationUrl: null,
        aliases: [],
        usageStatus: "primary",
        usageLabel: "Primary Stack",
        featured: true,
        displayOrder: 1,
        relatedProjects: [],
        relatedExperiences: [],
        relatedCredentials: [],
        relatedTechnologies: [],
        capabilityIds: [],
      },
      {
        id: "postgresql",
        slug: "postgresql",
        name: "PostgreSQL",
        shortName: "PG",
        description: "Relational storage",
        categoryIds: ["databases"],
        primaryCategoryId: "databases",
        primaryCategoryTitle: "Databases",
        categoryTitles: ["Databases"],
        icon: { type: "monogram", monogram: "PG" },
        brandColor: "#4169E1",
        officialUrl: null,
        documentationUrl: null,
        aliases: [],
        usageStatus: "project-based",
        usageLabel: "Project-Based",
        featured: false,
        displayOrder: 2,
        relatedProjects: [],
        relatedExperiences: [],
        relatedCredentials: [],
        relatedTechnologies: [],
        capabilityIds: [],
      },
    ];

    const grouped = buildResumeSkillsOverview({
      publishedTechnologies: mockTechs,
      verifiedDomains: [],
    });
    assert.equal(grouped.mode, "verified-technologies");
    assert.deepEqual(
      grouped.categories.map((cat) => cat.id),
      ["frontend", "databases"]
    );
    assert.equal(grouped.categories[0]?.items[0]?.name, "React");
    assert.equal(grouped.note, null);
  });

  it("reuses all 6 real published projects and flags illustrative concept thumbnails truthfully", () => {
    const allPublished = getPublishedProjects();
    const resumeProjects = selectResumeProjects(allPublished, null);
    assert.equal(resumeProjects.length, 6);
    assert.deepEqual(
      resumeProjects.map((p) => p.slug),
      ["staffsphere", "relay", "property25", "ai-voice-calling-agent", "portmic", "oops-we-did-it"]
    );
    assert.ok(resumeProjects.every((p) => p.caseStudyHref === `/work/${p.slug}`));
    assert.deepEqual(
      resumeProjects.map((project) => project.thumbnail?.isConceptVisual ?? null),
      allPublished.map(({ assets }) => {
        const thumbnail = assets.thumbnail ?? assets.cover;
        return thumbnail ? Boolean(thumbnail.isDemo) : null;
      })
    );

    const curated = selectResumeProjects(allPublished, ["staffsphere", "relay"]);
    assert.deepEqual(
      curated.map((p) => p.slug),
      ["staffsphere", "relay"]
    );
  });

  it("omits empty sections from quick section navigation and hides unconfigured social links", () => {
    const nav = deriveResumeSections({
      hasOverview: true,
      experienceCount: 0,
      skillCategoryCount: 1,
      projectCount: 6,
      educationCount: 1,
      certificationCount: 0,
      linkCount: 1,
    });
    assert.deepEqual(
      nav.map((item) => item.id),
      ["overview", "skills", "projects", "education", "links"]
    );
    assert.ok(!nav.some((item) => item.id === "experience"));
    assert.ok(!nav.some((item) => item.id === "certifications"));

    const links = buildResumeProfessionalLinks({
      portfolioUrl: "https://example.com",
      details,
      socials: [],
      projects: [],
      visibility: resumeConfig.visibility,
    });
    assert.deepEqual(
      links.map((item) => item.kind),
      ["portfolio"]
    );

    // Localhost/non-HTTPS URLs must NEVER leak into public verified Resume links or print output
    const localLinks = buildResumeProfessionalLinks({
      portfolioUrl: "http://localhost:3000",
      details,
      socials: [],
      projects: [],
      visibility: resumeConfig.visibility,
    });
    assert.deepEqual(localLinks, []);

    assert.deepEqual(selectVisibleCertifications([], true), []);
  });
});

describe("Resume Visibility Config, SEO Metadata & Downloadable ATS PDF Verification (Sections 14–16, 23, 27)", () => {
  it("validates public PDF path safety, file size formatting, and recruiter CTA target", () => {
    assert.equal(isSafePublicResumePdfPath("/resume/sumit-thakur-resume.pdf"), true);
    assert.equal(isSafePublicResumePdfPath("/documents/cv-2026.pdf"), true);
    assert.equal(isSafePublicResumePdfPath("/resume/../secret.pdf"), false);
    assert.equal(isSafePublicResumePdfPath("https://evil.com/cv.pdf"), false);
    assert.equal(isSafePublicResumePdfPath("/resume/not-a-pdf.txt"), false);
    assert.equal(formatResumeFileSize(6577), "6.4 KB");
    assert.equal(formatResumeFileSize(0), null);
    assert.equal(resumeConfig.recruiterCta.primaryHref, "/contact?type=job");
  });

  it("respects allowSearchIndexing for both robots metadata and sitemap eligibility", (t) => {
    const originalEnv = process.env;
    t.after(() => {
      process.env = originalEnv;
    });
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      VERCEL_TARGET_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://example.com",
      NEXT_PUBLIC_ENABLE_INDEXING: "true",
    };
    const indexableConfig: ResumeConfiguration = {
      ...resumeConfig,
      visibility: { ...resumeConfig.visibility, allowSearchIndexing: true },
    };
    const indexedMeta = buildResumeMetadata(indexableConfig);
    assert.equal(indexedMeta.title, "Resume");
    assert.deepEqual(indexedMeta.robots, { index: true, follow: true });
    assert.equal(shouldIncludeResumeInSitemap(indexableConfig), true);

    const noIndexConfig: ResumeConfiguration = {
      ...resumeConfig,
      visibility: {
        ...resumeConfig.visibility,
        allowSearchIndexing: false,
      },
    };
    const noIndexMeta = buildResumeMetadata(noIndexConfig);
    assert.deepEqual(noIndexMeta.robots, { index: false, follow: true });
    assert.equal(shouldIncludeResumeInSitemap(noIndexConfig), false);
  });

  it("verifies the configured PDF and checks the generated draft's text and structure", () => {
    const { filePath, status } = resumeConfig.document;
    assert.ok(isSafePublicResumePdfPath(filePath));
    const pdfPath = path.join(process.cwd(), "public", filePath);
    assert.ok(fs.existsSync(pdfPath), `Expected static PDF at ${filePath}`);
    const raw = fs.readFileSync(pdfPath);
    const text = raw.toString("latin1");

    assert.match(text, /^%PDF-(?:1\.[0-7]|2\.0)/);
    assert.ok(text.trimEnd().endsWith("%%EOF"), "PDF must end with %%EOF");
    if (status !== "draft") return;

    assert.ok(raw.length > 2000, "Generated draft should be non-empty");
    assert.ok(text.includes("\nxref\n"), "PDF must contain a valid xref table");
    assert.ok(text.includes("/BaseFont /Helvetica"), "PDF must embed standard ATS-readable font");
    assert.ok(text.includes("(SUMIT THAKUR) Tj"), "PDF must include real selectable name text");
    assert.ok(
      text.includes("DRAFT ATS RESUME"),
      "Draft PDF must be unambiguously labeled as a draft"
    );
    assert.ok(text.includes("StaffSphere"), "PDF must include verified real project StaffSphere");
    assert.ok(
      text.includes("Guru Gobind Singh Indraprastha University"),
      "PDF must include verified education record"
    );
  });
});
