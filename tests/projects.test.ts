import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getWorkArchiveHref } from "@/config/work";
import { PROJECT_REGISTRY } from "@/content/projects";
import { computeParallaxBounds } from "@/lib/animations/parallaxBounds";
import {
  buildProjectJsonLd,
  defineProject,
  getAllProjects,
  getFeaturedProjects,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getProjectNavigationContext,
  getProjectNavigationOrder,
  getProjectCategories,
  getProjectCategoryCounts,
  getProjectsByCategory,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getPublicProjectLinks,
  getRelatedProjects,
  getSelectedWorkProjects,
  isSafeExternalUrl,
  isSectionContentEmpty,
  serializeJsonLd,
  validateProject,
  validateProjectsCollection,
} from "@/lib/projects";
import { getArchitectureEdgePath, getArchitectureLayout } from "@/lib/projects/architectureLayout";
import {
  getDefaultProjectOverview,
  getPublishedFeatures,
  getRenderableCaseStudySections,
} from "@/lib/projects/caseStudyContent";
import { toProjectListing } from "@/lib/projects/projectListing";
import { createProjectMetricFormatter } from "@/lib/projects/projectMetric";
import { getNextProjectMedia } from "@/lib/projects/projectListing";
import type {
  ArchitectureDiagramModel,
  CaseStudySection,
  Project,
  ProjectMetricData,
} from "@/types";

function makeFixture(overrides: Partial<Parameters<typeof defineProject>[0]> = {}): Project {
  return defineProject({
    id: overrides.id ?? "fixture-alpha",
    slug: overrides.slug ?? "fixture-alpha",
    title: overrides.title ?? "Fixture Alpha",
    summary: overrides.summary ?? "Fixture summary for automated testing.",
    primaryCategory: overrides.primaryCategory ?? "Enterprise SaaS",
    categories: overrides.categories ?? ["full-stack"],
    featured: overrides.featured ?? false,
    published: overrides.published ?? true,
    displayOrder: overrides.displayOrder ?? 10,
    status: overrides.status ?? "unknown",
    caseStudyStatus: overrides.caseStudyStatus ?? "partial",
    ...overrides,
  });
}

describe("Canonical Project Registry & Validation (Prompt 17 Section 51)", () => {
  it("1. validates unique project IDs across the live canonical registry and flags duplicates", () => {
    const report = validateProjectsCollection(PROJECT_REGISTRY);
    assert.equal(
      report.valid,
      true,
      `Expected valid registry, got errors: ${JSON.stringify(report.errors)}`
    );
    assert.equal(report.errors.length, 0);
    assert.equal(report.totalProjects, 6);
    assert.equal(report.publishedProjects, 6);

    const dupA = makeFixture({ id: "dup-id", slug: "dup-slug-a", displayOrder: 1 });
    const dupB = makeFixture({ id: "dup-id", slug: "dup-slug-b", displayOrder: 2 });
    const dupReport = validateProjectsCollection([dupA, dupB]);
    assert.equal(dupReport.valid, false);
    assert.ok(dupReport.errors.some((issue) => issue.code === "duplicate-id"));
  });

  it("2. validates unique project slugs and enforces lowercase kebab-case format", () => {
    const slugs = PROJECT_REGISTRY.map((p) => p.slug);
    assert.deepEqual(slugs, [
      "staffsphere",
      "relay",
      "property25",
      "ai-voice-calling-agent",
      "portmic",
      "oops-we-did-it",
    ]);

    const dupSlugA = makeFixture({ id: "a", slug: "shared-slug", displayOrder: 1 });
    const dupSlugB = makeFixture({ id: "b", slug: "shared-slug", displayOrder: 2 });
    const dupReport = validateProjectsCollection([dupSlugA, dupSlugB]);
    assert.equal(dupReport.valid, false);
    assert.ok(dupReport.errors.some((issue) => issue.code === "duplicate-slug"));

    const badSlug = makeFixture({ id: "bad", slug: "Invalid_Slug!", displayOrder: 1 });
    const badSlugReport = validateProject(badSlug, [badSlug]);
    assert.equal(badSlugReport.valid, false);
    assert.ok(badSlugReport.errors.some((issue) => issue.code === "invalid-slug"));
  });

  it("3. resolves projects cleanly by slug with case/whitespace normalization", () => {
    assert.equal(getProjectBySlug("staffsphere")?.title, "StaffSphere");
    assert.equal(
      getPublishedProjectBySlug("  AI-VOICE-CALLING-AGENT ")?.id,
      "ai-voice-calling-agent"
    );
    assert.equal(getPublishedProjectBySlug("oops-we-did-it")?.title, "Oops We Did It");
  });

  it("4. filters published projects exclusively without mutating the source array", () => {
    const publishedItem = makeFixture({ id: "pub", slug: "pub", published: true, displayOrder: 2 });
    const draftItem = makeFixture({ id: "priv", slug: "priv", published: false, displayOrder: 1 });
    const raw: readonly Project[] = [publishedItem, draftItem];

    const published = getPublishedProjects(raw);
    assert.deepEqual(
      published.map((p) => p.id),
      ["pub"]
    );
    assert.deepEqual(
      getAllProjects(raw).map((p) => p.id),
      ["priv", "pub"]
    );
    // Original order untouched
    assert.equal(raw[0]?.id, "pub");
  });

  it("5. filters featured projects strictly from published records", () => {
    const featured = getFeaturedProjects(PROJECT_REGISTRY);
    assert.deepEqual(
      featured.map((p) => p.slug),
      ["staffsphere", "relay", "property25", "ai-voice-calling-agent"]
    );

    const mix = [
      makeFixture({
        id: "pub-feat",
        slug: "pub-feat",
        published: true,
        featured: true,
        displayOrder: 1,
      }),
      makeFixture({
        id: "priv-feat",
        slug: "priv-feat",
        published: false,
        featured: true,
        displayOrder: 2,
      }),
      makeFixture({
        id: "pub-std",
        slug: "pub-std",
        published: true,
        featured: false,
        displayOrder: 3,
      }),
    ];
    assert.deepEqual(
      getFeaturedProjects(mix).map((p) => p.id),
      ["pub-feat"]
    );
    assert.deepEqual(
      getSelectedWorkProjects(["priv-feat", "pub-feat"], 4, mix).map((p) => p.id),
      ["pub-feat"]
    );
  });

  it("6. filters published projects accurately by Work category", () => {
    assert.equal(getProjectsByCategory("all", PROJECT_REGISTRY).length, 6);
    assert.deepEqual(
      getProjectsByCategory("full-stack", PROJECT_REGISTRY).map((p) => p.slug),
      ["staffsphere", "relay", "property25"]
    );
    assert.deepEqual(
      getProjectsByCategory("ai-automation", PROJECT_REGISTRY).map((p) => p.slug),
      ["relay", "ai-voice-calling-agent"]
    );
    assert.deepEqual(
      getProjectsByCategory("web-development", PROJECT_REGISTRY).map((p) => p.slug),
      ["property25", "portmic", "oops-we-did-it"]
    );
    assert.deepEqual(
      getProjectsByCategory("digital-products", PROJECT_REGISTRY).map((p) => p.slug),
      ["staffsphere", "relay", "portmic", "oops-we-did-it"]
    );
  });

  it("7. computes dynamic category counts excluding unpublished projects", () => {
    const counts = getProjectCategoryCounts(PROJECT_REGISTRY);
    assert.deepEqual(counts, {
      all: 6,
      "full-stack": 3,
      "ai-automation": 2,
      "web-development": 3,
      "digital-products": 4,
    });

    const partialMix = [
      makeFixture({
        id: "one",
        slug: "one",
        categories: ["ai-automation"],
        published: true,
        displayOrder: 1,
      }),
      makeFixture({
        id: "two",
        slug: "two",
        categories: ["full-stack"],
        published: false,
        displayOrder: 2,
      }),
    ];
    const partialCounts = getProjectCategoryCounts(partialMix);
    assert.equal(partialCounts.all, 1);
    assert.equal(partialCounts["ai-automation"], 1);
    assert.equal(partialCounts["full-stack"], 0);
    assert.deepEqual(
      getProjectCategories(partialMix).map((c) => c.id),
      ["all", "ai-automation"]
    );
  });

  it("8. orders projects deterministically by displayOrder with stable id tie-breaking", () => {
    const unordered = [
      makeFixture({ id: "c-item", slug: "c-item", displayOrder: 2 }),
      makeFixture({ id: "a-item", slug: "a-item", displayOrder: 2 }),
      makeFixture({ id: "first", slug: "first", displayOrder: 1 }),
    ];
    assert.deepEqual(
      getPublishedProjects(unordered).map((p) => p.id),
      ["first", "a-item", "c-item"]
    );
  });

  it("9. handles unknown project slugs gracefully", () => {
    assert.equal(getProjectBySlug("non-existent-project"), undefined);
    assert.equal(getPublishedProjectBySlug("non-existent-project"), undefined);
    assert.equal(getNextProject("non-existent-project"), null);
    assert.equal(getPreviousProject("non-existent-project"), null);
    assert.deepEqual(getRelatedProjects("non-existent-project"), []);
  });

  it("10. keeps unpublished projects strictly private across all public lookup utilities", () => {
    const pubA = makeFixture({
      id: "pub-a",
      slug: "pub-a",
      published: true,
      displayOrder: 1,
      relatedSlugs: ["secret-draft"],
    });
    const secret = makeFixture({
      id: "secret-draft",
      slug: "secret-draft",
      published: false,
      displayOrder: 2,
    });
    const pubB = makeFixture({
      id: "pub-b",
      slug: "pub-b",
      published: true,
      displayOrder: 3,
    });
    const mix = [pubA, secret, pubB];

    assert.equal(getProjectBySlug("secret-draft", mix)?.id, "secret-draft");
    assert.equal(getPublishedProjectBySlug("secret-draft", mix), undefined);
    assert.deepEqual(getRelatedProjects("pub-a", mix), []);
    assert.equal(getNextProject("pub-a", mix)?.slug, "pub-b");
    assert.equal(getNextProject("secret-draft", mix), null);
  });

  it("11. selects next project circularly across published projects and respects valid explicit overrides", () => {
    assert.equal(getNextProject("staffsphere")?.slug, "relay");
    assert.equal(getNextProject("relay")?.slug, "property25");
    assert.equal(getNextProject("property25")?.slug, "ai-voice-calling-agent");
    assert.equal(getNextProject("ai-voice-calling-agent")?.slug, "portmic");
    assert.equal(getNextProject("portmic")?.slug, "oops-we-did-it");
    assert.equal(getNextProject("oops-we-did-it")?.slug, "staffsphere");

    const custom = [
      makeFixture({ id: "p1", slug: "p1", displayOrder: 1, nextProjectSlug: "p3" }),
      makeFixture({ id: "p2", slug: "p2", displayOrder: 2 }),
      makeFixture({ id: "p3", slug: "p3", displayOrder: 3 }),
    ];
    assert.equal(getNextProject("p1", custom)?.slug, "p3");
  });

  it("12. selects previous project circularly across published projects", () => {
    assert.equal(getPreviousProject("staffsphere")?.slug, "oops-we-did-it");
    assert.equal(getPreviousProject("relay")?.slug, "staffsphere");
    assert.equal(getPreviousProject("oops-we-did-it")?.slug, "portmic");
  });

  it("13. handles single-project portfolios without self-referencing next/previous links", () => {
    const solo = [makeFixture({ id: "only", slug: "only", published: true, displayOrder: 1 })];
    assert.equal(getNextProject("only", solo), null);
    assert.equal(getPreviousProject("only", solo), null);
  });

  it("14. handles empty project collections cleanly across all helpers", () => {
    const empty: readonly Project[] = [];
    assert.deepEqual(getAllProjects(empty), []);
    assert.deepEqual(getPublishedProjects(empty), []);
    assert.deepEqual(getFeaturedProjects(empty), []);
    assert.deepEqual(getProjectsByCategory("all", empty), []);
    assert.equal(getNextProject("anything", empty), null);
    assert.equal(getPreviousProject("anything", empty), null);
    const report = validateProjectsCollection(empty);
    assert.equal(report.valid, true);
    assert.equal(report.totalProjects, 0);
  });

  it("15. rejects unsafe external URLs and hides non-public links", () => {
    assert.equal(isSafeExternalUrl("https://example.com"), true);
    assert.equal(isSafeExternalUrl("http://example.com/demo"), true);
    assert.equal(isSafeExternalUrl("javascript:alert(1)"), false);
    assert.equal(isSafeExternalUrl("data:text/html,<script>alert(1)</script>"), false);
    assert.equal(isSafeExternalUrl("vbscript:msgbox(1)"), false);
    assert.equal(isSafeExternalUrl("https://user:pass@example.com"), false);
    assert.equal(isSafeExternalUrl("/relative/path"), false);
    assert.equal(isSafeExternalUrl(""), false);

    const unsafeProject = makeFixture({
      id: "unsafe-links",
      slug: "unsafe-links",
      links: {
        live: {
          label: "Live site",
          url: "javascript:alert('xss')",
          type: "live",
          visibility: "public",
        },
        github: {
          label: "Private Repo",
          url: "https://github.com/example/private-repo",
          type: "github",
          visibility: "private",
        },
      },
    });

    assert.deepEqual(getPublicProjectLinks(unsafeProject), []);
    const result = validateProject(unsafeProject, [unsafeProject]);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((issue) => issue.code === "unsafe-external-url"));
    assert.ok(result.info.some((issue) => issue.code === "non-public-link"));
  });

  it("16. catches invalid section configurations, duplicate section IDs, bad image dims & bad next refs", () => {
    const badSections = [
      { id: "sec-1", type: "rich-text", paragraphs: ["Valid paragraph."] },
      { id: "sec-1", type: "quote", quote: "Duplicate id quote" },
      { id: "sec-empty", type: "features", items: [] },
      { id: "sec-unknown", type: "unsupported-block" } as unknown as CaseStudySection,
    ] satisfies CaseStudySection[];

    const brokenProject = makeFixture({
      id: "broken-sections",
      slug: "broken-sections",
      nextProjectSlug: "broken-sections",
      assets: {
        cover: {
          src: "/images/projects/broken/cover.webp",
          alt: "",
          width: 0,
          height: -100,
        },
      },
      sections: badSections,
    });

    const result = validateProject(brokenProject, [brokenProject]);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((issue) => issue.code === "duplicate-section-id"));
    assert.ok(result.errors.some((issue) => issue.code === "unsupported-section-type"));
    assert.ok(result.errors.some((issue) => issue.code === "missing-image-alt"));
    assert.ok(result.errors.some((issue) => issue.code === "invalid-image-dimensions"));
    assert.ok(result.errors.some((issue) => issue.code === "self-next-project"));
    assert.ok(result.warnings.some((issue) => issue.code === "empty-section"));
  });

  it("17. serializes truthful Schema.org JSON-LD safely without script-closing injection", () => {
    const project = getPublishedProjectBySlug("staffsphere");
    assert.ok(project);
    const jsonLd = buildProjectJsonLd(project);
    assert.equal(jsonLd["@type"], "WebApplication");
    assert.equal(jsonLd.name, "StaffSphere");
    assert.equal("aggregateRating" in jsonLd, false);
    assert.equal("offers" in jsonLd, false);
    assert.equal("creator" in jsonLd, false);

    const escaped = serializeJsonLd({ danger: "</script><script>alert(1)</script>" });
    assert.equal(escaped.includes("</script>"), false);
    assert.ok(escaped.includes("\\u003c/script\\u003e"));
  });
});

describe("Cinematic project media validation (Prompt 18)", () => {
  const shot = (src: string, w = 1600, h = 1000) => ({
    src,
    alt: `Alt for ${src}`,
    width: w,
    height: h,
  });

  const mediaProject = (sections: CaseStudySection[]) =>
    defineProject({
      id: "media-fixture",
      slug: "media-fixture",
      title: "Media Fixture",
      summary: "Fixture for media validation.",
      primaryCategory: "Enterprise SaaS",
      categories: ["full-stack"],
      featured: false,
      published: true,
      displayOrder: 50,
      status: "unknown",
      caseStudyStatus: "partial",
      sections,
    });

  it("18. accepts a complete laptop + phone + gallery + video media composition", () => {
    const project = mediaProject([
      { id: "lap", type: "laptop", screenshot: shot("/a.webp") },
      {
        id: "ph",
        type: "phone",
        screens: [shot("/m1.webp", 780, 1690), shot("/m2.webp", 780, 1690)],
      },
      { id: "gal", type: "gallery", images: [shot("/g1.webp"), shot("/g2.webp")] },
      {
        id: "vid",
        type: "video",
        video: {
          src: "/v.mp4",
          width: 1920,
          height: 1080,
          hasAudio: false,
          description: "Silent walkthrough.",
        },
      },
    ]);
    const result = validateProject(project, [project]);
    assert.equal(result.valid, true, JSON.stringify(result.errors));
    assert.equal(result.warnings.length, 0);
  });

  it("19. warns when desktop captures or duplicates are placed in phone mockups", () => {
    const project = mediaProject([
      {
        id: "ph",
        type: "phone",
        screens: [shot("/desktop.webp", 1600, 1000), shot("/desktop.webp", 1600, 1000)],
      },
    ]);
    const result = validateProject(project, [project]);
    assert.ok(result.warnings.some((w) => w.code === "phone-not-portrait"));
    assert.ok(result.warnings.some((w) => w.code === "duplicate-phone-screen"));
  });

  it("20. enforces accessible video metadata and silent decorative loops", () => {
    const project = mediaProject([
      {
        id: "v1",
        type: "video",
        video: { src: "/v.mp4", width: 1280, height: 720, hasAudio: true },
      },
      {
        id: "v2",
        type: "video",
        video: { src: "/loop.mp4", width: 1280, height: 720, hasAudio: true, mode: "decorative" },
      },
    ]);
    const result = validateProject(project, [project]);
    assert.ok(result.warnings.some((w) => w.code === "video-missing-captions"));
    assert.ok(result.errors.some((e) => e.code === "decorative-video-audio"));
  });

  it("21. skips incomplete optional media sections instead of rendering placeholders", () => {
    assert.equal(isSectionContentEmpty({ id: "g", type: "gallery", images: [] }), true);
    assert.equal(isSectionContentEmpty({ id: "p", type: "phone", screens: [] }), true);
    assert.equal(
      isSectionContentEmpty({
        id: "m",
        type: "multi-device",
        composition: "laptop-phone",
        primary: shot("/a.webp"),
      }),
      true
    );
    assert.equal(
      isSectionContentEmpty({
        id: "m2",
        type: "multi-device",
        composition: "laptop-phone",
        primary: shot("/a.webp"),
        phone: shot("/m.webp", 780, 1690),
      }),
      false
    );
  });

  it("22. computes overscan-safe parallax bounds and disables unsafe travel", () => {
    // Square-ish frame cropped from a much taller image: travel capped by 12% of height
    const capped = computeParallaxBounds(1200, 600, {
      naturalAspect: 1600 / 1500,
      viewportWidth: 1440,
    });
    assert.equal(capped.disabled, false);
    assert.ok(capped.distance <= 72 && capped.distance > 0);

    // Frame that exactly matches the image ratio has no overscan -> disabled
    const none = computeParallaxBounds(1200, 750, {
      naturalAspect: 1600 / 1000,
      viewportWidth: 1440,
    });
    assert.equal(none.disabled, true);
    assert.equal(none.distance, 0);

    // Mobile viewport uses the (smaller) mobile distance
    const mobile = computeParallaxBounds(390, 220, { naturalAspect: 1, viewportWidth: 390 });
    assert.ok(mobile.distance <= 26);
  });
});

describe("Case study storytelling content", () => {
  const architecture: ArchitectureDiagramModel = {
    id: "system-context",
    title: "Illustrative system",
    diagramType: "system-context",
    accessibleSummary: "A reader sends a request to the example service.",
    groups: [{ id: "app", label: "Application" }],
    nodes: [
      { id: "reader", type: "user", label: "Reader", description: "Requests a document." },
      {
        id: "service",
        type: "backend",
        label: "Service",
        groupId: "app",
        description: "Reads the example record.",
        technologyIds: ["nodejs"],
      },
    ],
    edges: [
      {
        id: "reads",
        source: "reader",
        target: "service",
        label: "Requests a document",
        direction: "forward",
        relationship: "request",
      },
    ],
  };
  const metric: ProjectMetricData = {
    label: "Illustrative completion rate",
    value: 36.5,
    baseline: 25,
    decimals: 1,
    unit: "percent",
    context: "A synthetic comparison used in testing.",
    method: "Scripted inputs",
    period: "Two batches",
    publicationStatus: "verified",
    animate: true,
  };

  it("resolves canonical references in authored sections and validates the full story", () => {
    const project = makeFixture({
      technologyUses: [{ technologyId: "nodejs", usage: "Sample service." }],
      assets: {
        gallery: [
          { id: "view", alt: "Fixture screen", src: "/fixture.webp", width: 960, height: 600 },
        ],
      },
      features: [
        {
          id: "view",
          title: "Document view",
          summary: "Sample capability.",
          publicationStatus: "published",
          media: { type: "browser", assetId: "view" },
        },
      ],
      sections: [
        { id: "stack", type: "technology-stack" },
        { id: "features", type: "feature-explorer", featureIds: ["view"] },
        { id: "architecture", type: "architecture", architecture },
        {
          id: "workflow",
          type: "workflow",
          steps: [
            {
              title: "Read",
              description: "Send a request.",
              imageId: "view",
              technologyId: "nodejs",
              architecture: { sectionId: "architecture", nodeId: "service" },
            },
          ],
        },
        { id: "results", type: "results", metrics: [metric] },
      ],
    });
    assert.deepEqual(validateProject(project).errors, []);
    assert.deepEqual(
      getRenderableCaseStudySections(project).map(({ id }) => id),
      ["stack", "features", "architecture", "workflow", "results"]
    );
    assert.equal(buildProjectJsonLd(project).keywords, "Node.js");
  });

  it("rejects missing graph summaries, dangling, duplicate or overlapping diagram references", () => {
    const project = makeFixture({
      sections: [
        {
          id: "diagram",
          type: "architecture",
          architecture: {
            ...architecture,
            accessibleSummary: "",
            nodes: [
              { ...architecture.nodes[0]!, position: { row: 1, column: 1 } },
              {
                ...architecture.nodes[1]!,
                id: "reader",
                groupId: "missing",
                position: { row: 1, column: 1 },
              },
            ],
            edges: [{ ...architecture.edges[0]!, target: "missing" }],
          },
        },
      ],
    });
    const errors = validateProject(project).errors.map(({ code }) => code);
    for (const code of [
      "missing-architecture-summary",
      "invalid-architecture-node-id",
      "invalid-architecture-edge",
      "invalid-architecture-position",
      "unknown-architecture-group",
      "unknown-project-technology",
    ]) {
      assert.ok(errors.includes(code), code);
    }
    const { width, height, positions } = getArchitectureLayout(architecture.nodes);
    assert.deepEqual([width, height], [200, 100]);
    assert.equal(
      getArchitectureEdgePath(positions.get("reader")!, positions.get("service")!),
      "M89 50H111"
    );
    assert.equal(
      getArchitectureEdgePath({ column: 2, row: 1 }, { column: 2, row: 2 }),
      "M150 84V116"
    );
  });

  it("rejects bad feature references, duplicate IDs and conflicting media identities", () => {
    const image = {
      id: "portrait",
      src: "/fixture.webp",
      alt: "Sample screen",
      width: 1600,
      height: 1000,
    };
    const project = makeFixture({
      assets: { gallery: [image, { ...image, src: "/other.webp" }] },
      features: [
        {
          id: "capture",
          title: "Capture",
          summary: "Sample capability.",
          media: { type: "phone", assetId: "portrait" },
          publicationStatus: "published",
        },
        {
          id: "capture",
          title: "",
          summary: "",
          media: { type: "video", assetId: "portrait" },
          publicationStatus: "published",
        },
      ],
      sections: [
        { id: "features", type: "feature-explorer", featureIds: ["capture", "capture", "unknown"] },
      ],
    });
    const errors = validateProject(project).errors.map(({ code }) => code);
    for (const code of [
      "ambiguous-story-asset",
      "invalid-feature-id",
      "invalid-feature-phone",
      "invalid-feature-media",
      "missing-feature-copy",
      "duplicate-section-feature",
      "unknown-section-feature",
    ]) {
      assert.ok(errors.includes(code), code);
    }
  });

  it("omits drafts, missing optional data and development metrics from public output", () => {
    const project = makeFixture({
      subtitle: "Fixture subtitle",
      description: "Fixture subtitle",
      features: [
        { id: "draft-entry", title: "Draft sample", summary: "", publicationStatus: "draft" },
      ],
      sections: [
        { id: "drafts", type: "features", featureIds: ["draft-entry"] },
        { id: "stack", type: "technology-stack" },
        { id: "empty", type: "technical-deep-dive", topics: [] },
        { id: "hidden", type: "rich-text", paragraphs: ["Staged example."], hidden: true },
        { id: "metrics", type: "results", metrics: [{ ...metric, publicationStatus: "fixture" }] },
      ],
    });
    assert.deepEqual(getPublishedFeatures(project, ["draft-entry"]), []);
    assert.deepEqual(getRenderableCaseStudySections(project), []);
    assert.deepEqual(
      getRenderableCaseStudySections({ ...project, published: false }, true).map(({ id }) => id),
      ["metrics"]
    );
    assert.equal(getDefaultProjectOverview(project)?.paragraphs, undefined);
    assert.equal(
      validateProject(project).errors.some(({ code }) => code === "invalid-metric-publication"),
      true
    );
    const listing = toProjectListing(project);
    assert.deepEqual(Object.keys(listing.assets), ["thumbnail", "hoverPreview", "cover"]);
    for (const field of ["sections", "features", "technologyUses", "links"])
      assert.equal(Object.hasOwn(listing, field), false);
  });

  it("formats comparison values exactly and rejects precision loss or unmeasured animation", () => {
    const format = createProjectMetricFormatter(metric);
    assert.equal(format(metric.value), "36.5%");
    assert.equal(format(metric.baseline!), "25.0%");
    assert.equal(createProjectMetricFormatter({ unit: "ms", decimals: 2 })(1234.5), "1,234.50 ms");
    const project = makeFixture({
      sections: [
        {
          id: "results",
          type: "results",
          metrics: [{ ...metric, decimals: 0, baseline: undefined, context: "" }],
        },
      ],
    });
    const errors = validateProject(project).errors.map(({ code }) => code);
    for (const code of [
      "invalid-metric-value",
      "missing-metric-context",
      "missing-metric-baseline",
    ]) {
      assert.ok(errors.includes(code), code);
    }
  });
});

describe("Project endings and archive return targets", () => {
  it("derives positions and both neighbours for every published project", () => {
    const order = getProjectNavigationOrder();
    assert.deepEqual(
      order.map(({ slug }) => slug),
      ["staffsphere", "relay", "property25", "ai-voice-calling-agent", "portmic", "oops-we-did-it"]
    );
    order.forEach(({ slug }, index) => {
      const navigation = getProjectNavigationContext(slug);
      assert.equal(navigation?.position, index + 1);
      assert.equal(navigation?.total, order.length);
      assert.equal(navigation?.next?.project.slug, order[(index + 1) % order.length]?.slug);
      assert.equal(navigation?.next?.position, ((index + 1) % order.length) + 1);
      assert.equal(
        navigation?.previous?.slug,
        order[(index - 1 + order.length) % order.length]?.slug
      );
    });
  });

  it("supports open ends and a single-project Work fallback", () => {
    assert.equal(getPreviousProject("staffsphere", PROJECT_REGISTRY, { loop: false }), null);
    assert.equal(getNextProject("oops-we-did-it", PROJECT_REGISTRY, { loop: false }), null);
    const only = makeFixture({ id: "solo", slug: "solo" });
    assert.deepEqual(getProjectNavigationContext("solo", [only]), {
      position: 1,
      total: 1,
      previous: null,
      next: null,
    });
    assert.equal(getProjectNavigationContext("absent", [only]), null);
    assert.equal(getProjectNavigationContext("absent", []), null);
  });

  it("filters draft, invalid and duplicated slugs from navigation and handles invalid order safely", () => {
    const invalidOrder = makeFixture({
      id: "late",
      slug: "late",
      displayOrder: NaN,
      nextProjectSlug: "draft-item",
    });
    const collision = makeFixture({ id: "same-b", slug: "same", displayOrder: 1 });
    const first = makeFixture({ id: "same-a", slug: "same", displayOrder: 1 });
    const draft = makeFixture({
      id: "draft",
      slug: "draft-item",
      displayOrder: 0,
      published: false,
    });
    const invalid = makeFixture({ id: "invalid", slug: "../wrong", displayOrder: 0 });
    const order = [invalidOrder, collision, invalid, draft, first] as const;

    assert.deepEqual(
      getProjectNavigationOrder(order).map((project) => project.id),
      ["same-a", "late"]
    );
    assert.equal(getNextProject("late", order)?.id, "same-a");
    assert.equal(getProjectNavigationContext("draft-item", order), null);
    assert.equal(validateProjectsCollection(order).valid, false);
  });

  it("uses only valid archive category and view parameters in a return URL", () => {
    assert.equal(
      getWorkArchiveHref("?utm_source=example&view=grid&category=ai-automation"),
      "/work?category=ai-automation&view=grid"
    );
    assert.equal(
      getWorkArchiveHref("category=invalid&view=unknown&return=https://example.test"),
      "/work"
    );
    assert.equal(getWorkArchiveHref("?category=all&view=list"), "/work?view=list");
    assert.equal(
      getWorkArchiveHref("?category=web-development&category=all"),
      "/work?category=web-development"
    );
  });

  it("prefers the approved thumbnail and uses a cover or text-led section as needed", () => {
    const cover = { src: "/images/cover.webp", alt: "Editorial cover", width: 1200, height: 800 };
    const thumbnail = { ...cover, src: "/images/thumb.webp", width: 800 };
    assert.equal(getNextProjectMedia({ thumbnail, cover }), thumbnail);
    assert.equal(getNextProjectMedia({ thumbnail: null, cover }), cover);
    assert.equal(getNextProjectMedia({ thumbnail: { ...thumbnail, width: 0 }, cover }), cover);
    assert.equal(getNextProjectMedia({ thumbnail: null, cover: null }), null);
  });
});
