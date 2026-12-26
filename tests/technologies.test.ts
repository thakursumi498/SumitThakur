import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TECHNOLOGIES } from "@/config/technologies";
import {
  resolveActiveRouteId,
  resolveRouteNavigationAppearance,
  resolveRouteTransitionTitle,
} from "@/lib/animations/navigation";
import {
  buildSkillsPageData,
  filterTechnologies,
  getFeaturedTechnologies,
  getProjectsByTechnology,
  getRelatedTechnologies,
  getTechnologiesByCategory,
  getTechnologiesByExperience,
  getTechnologiesByProject,
  getTechnologiesByUsageStatus,
  getTechnologyById,
  getTechnologyBySlug,
  getTechnologyCategories,
  getTechnologyCategoryCounts,
  normalizeExplorerCategory,
  normalizeExplorerUsage,
  normalizeExplorerView,
  searchTechnologies,
} from "@/lib/technologies/selectors";
import {
  isSafeLocalIconPath,
  isSafeTechnologyUrl,
  isValidHexColor,
  validateTechnologyRegistry,
} from "@/lib/technologies/validation";
import type {
  EngineeringCapability,
  TechnologyRecord,
  TechnologyRelatedCredential,
  TechnologyRelatedExperience,
  TechnologyRelatedProject,
} from "@/types/technology";

const PROJECT_MAP = new Map<string, TechnologyRelatedProject>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "Enterprise SaaS",
      href: "/work/staffsphere",
    },
  ],
  [
    "relay",
    {
      id: "relay",
      slug: "relay",
      title: "Relay",
      category: "AI & Automation",
      href: "/work/relay",
    },
  ],
]);

const EXPERIENCE_MAP = new Map<string, TechnologyRelatedExperience>([
  [
    "exp-1",
    {
      id: "exp-1",
      anchor: "experience-1",
      roleTitle: "Full-Stack Engineer",
      companyName: "Example Co",
      periodDisplay: "2025",
      href: "/experience#experience-1",
    },
  ],
]);

const CREDENTIAL_MAP = new Map<string, TechnologyRelatedCredential>([
  [
    "cred-1",
    {
      id: "cred-1",
      title: "Cloud Practitioner",
      issuerName: "Example Cloud",
      verificationUrl: "https://example.com/verify/1",
    },
  ],
]);

function makeTech(
  overrides: Partial<TechnologyRecord> & { id: string; slug: string; name: string }
): TechnologyRecord {
  return {
    shortName: overrides.name.slice(0, 2).toUpperCase(),
    description: `${overrides.name} approved description.`,
    categoryIds: ["frontend"],
    primaryCategoryId: "frontend",
    icon: { type: "monogram", monogram: overrides.name.slice(0, 2).toUpperCase() },
    brandColor: "#455CE9",
    officialUrl: "https://example.com",
    usageStatus: "primary",
    featured: false,
    displayOrder: 10,
    approvalStatus: "published",
    published: true,
    ...overrides,
  };
}

describe("Canonical Technology Registry Validation (Prompt 26 Section 88)", () => {
  it("flags duplicate IDs, slugs, aliases, unsafe URLs, invalid hex colors, and unknown refs", () => {
    const records: TechnologyRecord[] = [
      makeTech({
        id: "typescript",
        slug: "typescript",
        name: "TypeScript",
        aliases: ["ts"],
        relatedProjectIds: ["staffsphere", "unpublished-project"],
        relatedExperienceIds: ["missing-exp"],
        relatedCertificationIds: ["missing-cred"],
        relatedTechnologyIds: ["typescript", "missing-peer"],
      }),
      makeTech({
        id: "typescript",
        slug: "typescript",
        name: "Bad Copy",
        aliases: ["TS"],
        categoryIds: ["backend"],
        primaryCategoryId: "frontend",
        brandColor: "not-a-hex",
        officialUrl: "javascript:alert(1)",
        documentationUrl: "http://insecure.example.com",
        icon: { type: "local-svg", src: "/icons/../../etc/passwd.svg", monogram: "" },
        approvalStatus: "draft",
        published: true,
      }),
    ];

    const issues = validateTechnologyRegistry({
      technologies: records,
      knownProjectIds: new Set(["staffsphere"]),
      knownExperienceIds: new Set(["exp-1"]),
      knownCertificationIds: new Set(["cred-1"]),
    });

    assert.ok(issues.some((i) => i.field === "id"));
    assert.ok(issues.some((i) => i.field === "slug"));
    assert.ok(issues.some((i) => i.field === "aliases"));
    assert.ok(issues.some((i) => i.field === "primaryCategoryId"));
    assert.ok(issues.some((i) => i.field === "brandColor"));
    assert.ok(issues.some((i) => i.field === "officialUrl"));
    assert.ok(issues.some((i) => i.field === "documentationUrl"));
    assert.ok(issues.some((i) => i.field === "icon"));
    assert.ok(issues.some((i) => i.field === "icon.src"));
    assert.ok(issues.some((i) => i.field === "approvalStatus"));
    assert.ok(issues.some((i) => i.field === "relatedProjectIds"));
    assert.ok(issues.some((i) => i.field === "relatedExperienceIds"));
    assert.ok(issues.some((i) => i.field === "relatedCertificationIds"));
    assert.ok(issues.some((i) => i.field === "relatedTechnologyIds"));
  });

  it("validates canonical vocabulary definitions and URL/icon/color safety helpers", () => {
    assert.equal(isSafeTechnologyUrl("https://nextjs.org/"), true);
    assert.equal(isSafeTechnologyUrl("http://nextjs.org/"), false);
    assert.equal(isSafeTechnologyUrl("javascript:void(0)"), false);
    assert.equal(isValidHexColor("#455CE9"), true);
    assert.equal(isValidHexColor("blue"), false);
    assert.equal(isSafeLocalIconPath("/icons/technologies/nextjs.svg"), true);
    assert.equal(isSafeLocalIconPath("/icons/technologies/../secret.svg"), false);

    // Every canonical vocabulary entry in TECHNOLOGIES must have valid URL, color, and monogram
    for (const entry of Object.values(TECHNOLOGIES)) {
      assert.equal(isSafeTechnologyUrl(entry.officialUrl), true, `Unsafe URL on ${entry.id}`);
      assert.equal(isValidHexColor(entry.brandColor), true, `Invalid brandColor on ${entry.id}`);
      assert.ok(entry.icon.monogram.trim().length > 0, `Missing monogram on ${entry.id}`);
    }
  });
});

describe("Technology Selectors, Search, Aliases, Categories & Relationships", () => {
  const sampleRecords: TechnologyRecord[] = [
    makeTech({
      id: "nextjs",
      slug: "nextjs",
      name: "Next.js",
      shortName: "NX",
      categoryIds: ["frontend", "backend"],
      primaryCategoryId: "frontend",
      aliases: ["next", "app router"],
      usageStatus: "primary",
      featured: true,
      displayOrder: 2,
      relatedProjectIds: ["staffsphere", "unpublished-secret"],
      relatedExperienceIds: ["exp-1"],
      relatedCertificationIds: ["cred-1"],
      relatedTechnologyIds: ["typescript", "postgresql"],
      privateNotes: "SECRET_INTERNAL_NOTE_NOT_SEARCHABLE",
    }),
    makeTech({
      id: "typescript",
      slug: "typescript",
      name: "TypeScript",
      shortName: "TS",
      categoryIds: ["languages", "frontend"],
      primaryCategoryId: "languages",
      aliases: ["ts", "typed js"],
      usageStatus: "primary",
      featured: true,
      displayOrder: 1,
      relatedTechnologyIds: ["nextjs"],
    }),
    makeTech({
      id: "postgresql",
      slug: "postgresql",
      name: "PostgreSQL",
      shortName: "PG",
      categoryIds: ["databases"],
      primaryCategoryId: "databases",
      aliases: ["postgres", "psql"],
      usageStatus: "project-based",
      featured: false,
      displayOrder: 3,
      relatedProjectIds: ["relay"],
    }),
    makeTech({
      id: "redis",
      slug: "redis",
      name: "Redis",
      shortName: "RD",
      categoryIds: ["databases"],
      primaryCategoryId: "databases",
      usageStatus: "exploring",
      featured: true,
      displayOrder: 4,
    }),
    makeTech({
      id: "hidden-draft",
      slug: "hidden-draft",
      name: "Draft Only",
      approvalStatus: "draft",
      published: false,
      displayOrder: 0,
    }),
    makeTech({
      id: "hidden-specimen",
      slug: "hidden-specimen",
      name: "Specimen Only",
      devSpecimen: true,
      displayOrder: 0,
    }),
  ];

  const capabilities: EngineeringCapability[] = [
    {
      id: "cap-1",
      slug: "full-stack",
      title: "Full-Stack Engineering",
      description: "End-to-end systems.",
      category: "frontend",
      technologyIds: ["typescript", "nextjs", "hidden-draft"],
      relatedProjectIds: ["staffsphere"],
      displayOrder: 1,
      approvalStatus: "published",
      published: true,
    },
  ];

  const data = buildSkillsPageData({
    technologies: sampleRecords,
    capabilities,
    projectMap: PROJECT_MAP,
    experienceMap: EXPERIENCE_MAP,
    credentialMap: CREDENTIAL_MAP,
    allowDevSpecimens: false,
  });

  it("filters drafts & devSpecimens, sorts deterministically, and derives multi-category counts without duplicating All", () => {
    assert.equal(data.totalPublishedCount, 4);
    assert.deepEqual(
      data.technologies.map((t) => t.id),
      ["typescript", "nextjs", "postgresql", "redis"]
    );

    // Featured excludes `exploring` technologies
    assert.deepEqual(
      getFeaturedTechnologies(data.technologies).map((t) => t.id),
      ["typescript", "nextjs"]
    );
    assert.deepEqual(
      data.exploringTechnologies.map((t) => t.id),
      ["redis"]
    );

    // Multi-category counts: frontend has typescript + nextjs (2), backend has nextjs (1), databases has pg + redis (2)
    const counts = getTechnologyCategoryCounts(data.technologies);
    assert.equal(counts.get("frontend"), 2);
    assert.equal(counts.get("backend"), 1);
    assert.equal(counts.get("databases"), 2);
    assert.equal(counts.get("languages"), 1);

    // Empty categories are omitted
    const categories = getTechnologyCategories(data.technologies);
    assert.equal(categories.length, 4);
    assert.equal(
      categories.some((c) => c.id === "cloud-devops"),
      false
    );

    // Viewing All produces 4 unique items (no duplicates for multi-category nextjs/typescript)
    assert.equal(getTechnologiesByCategory(data.technologies, "all").length, 4);
    assert.equal(getTechnologiesByCategory(data.technologies, "frontend").length, 2);
  });

  it("supports case-insensitive, alias, whitespace-normalized search and never searches privateNotes", () => {
    assert.deepEqual(
      searchTechnologies(data.technologies, "  pOsTgReS  ").map((t) => t.id),
      ["postgresql"]
    );
    assert.deepEqual(
      searchTechnologies(data.technologies, "ts").map((t) => t.id),
      ["typescript"]
    );
    assert.deepEqual(
      searchTechnologies(data.technologies, "app   router").map((t) => t.id),
      ["nextjs"]
    );
    assert.equal(searchTechnologies(data.technologies, "SECRET_INTERNAL_NOTE").length, 0);

    // Combined filter: category + query + usage
    const combined = filterTechnologies(data.technologies, {
      category: "frontend",
      query: "next",
      usage: "primary",
    });
    assert.deepEqual(
      combined.map((t) => t.id),
      ["nextjs"]
    );
    assert.equal(getTechnologiesByUsageStatus(data.technologies, "project-based").length, 1);
  });

  it("resolves bidirectional relationships, excludes unpublished projects, and normalizes invalid query params", () => {
    const nextjs = getTechnologyById(data.technologies, "nextjs");
    assert.ok(nextjs);
    assert.equal(getTechnologyBySlug(data.technologies, "NEXTJS")?.id, "nextjs");
    assert.equal(nextjs.relatedProjects.length, 1);
    assert.equal(nextjs.relatedProjects[0]?.slug, "staffsphere");
    assert.equal(nextjs.relatedExperiences.length, 1);
    assert.equal(nextjs.relatedCredentials.length, 1);

    assert.deepEqual(
      getTechnologiesByProject(data.technologies, "staffsphere").map((t) => t.id),
      ["nextjs"]
    );
    assert.deepEqual(
      getProjectsByTechnology(data.technologies, "postgresql").map((p) => p.slug),
      ["relay"]
    );
    assert.deepEqual(
      getTechnologiesByExperience(data.technologies, "exp-1").map((t) => t.id),
      ["nextjs"]
    );
    assert.deepEqual(
      getRelatedTechnologies(data.technologies, "nextjs").map((t) => t.id),
      ["typescript", "postgresql"]
    );

    assert.equal(normalizeExplorerCategory("invalid-cat", data.categories), "all");
    assert.equal(normalizeExplorerCategory("frontend", data.categories), "frontend");
    assert.equal(normalizeExplorerView("invalid-view"), "grid");
    assert.equal(normalizeExplorerView("list"), "list");
    assert.equal(normalizeExplorerUsage("nonexistent", data.technologies), "all");
    assert.equal(normalizeExplorerUsage("primary", data.technologies), "primary");

    // Capabilities exclude unpublished draft technologies cleanly
    assert.equal(data.capabilities.length, 1);
    assert.deepEqual(
      data.capabilities[0]?.technologies.map((t) => t.id),
      ["typescript", "nextjs"]
    );
  });

  it("handles empty collections cleanly and wires /skills navigation appearance and transition title", () => {
    const empty = buildSkillsPageData({
      technologies: [],
      capabilities: [],
      projectMap: PROJECT_MAP,
      experienceMap: EXPERIENCE_MAP,
      credentialMap: CREDENTIAL_MAP,
    });
    assert.equal(empty.totalPublishedCount, 0);
    assert.equal(empty.categories.length, 0);
    assert.equal(empty.featuredTechnologies.length, 0);
    assert.equal(empty.capabilities.length, 0);

    assert.equal(resolveActiveRouteId("/skills"), "skills");
    assert.equal(resolveRouteNavigationAppearance("/skills"), "light");
    assert.equal(resolveRouteTransitionTitle("/skills"), "Skills");
  });
});
