import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TECHNOLOGIES } from "@/config/technologies";
import {
  getConnectedTechnologyIds,
  getFeaturedGraphNodes,
  getPublishedGraphEdges,
  getPublishedGraphNodes,
  getRelationshipsByCapability,
  getRelationshipsByCategory,
  getRelationshipsByProject,
  getTechnologyGraph,
  getTechnologyGraphSummary,
  getTechnologyNeighbors,
  getTechnologyRelationships,
  getTechnologySubgraph,
  normalizeEcosystemViewParam,
  resolveActivePauseReasons,
  resolveDeepLinkedTechnologyId,
  shouldOrbitRun,
} from "@/lib/technologies/graphSelectors";
import { validateTechnologyGraph } from "@/lib/technologies/graphValidation";
import { buildSkillsPageData } from "@/lib/technologies/selectors";
import {
  clampPointToBounds,
  computeClusterLayout,
  computeConnectionPath,
  computeMinRingRadius,
  computeOrbitLayout,
  computeOrbitNodePosition,
  computeResponsiveRingRadii,
  detectNodeCollisions,
} from "@/lib/visualization";
import type { TechnologyRelationshipRecord } from "@/types/ecosystem";
import type {
  EngineeringCapability,
  TechnologyRecord,
  TechnologyRelatedProject,
} from "@/types/technology";

const PROJECT_MAP = new Map<string, TechnologyRelatedProject>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "SaaS Platform",
      href: "/work/staffsphere",
      thumbnailSrc: null,
    },
  ],
]);

function makeRecord(
  id: keyof typeof TECHNOLOGIES,
  extra: Partial<TechnologyRecord> = {}
): TechnologyRecord {
  const v = TECHNOLOGIES[id];
  return {
    id: v.id,
    slug: v.slug,
    name: v.name,
    shortName: v.shortName,
    description: v.description,
    categoryIds: v.categoryIds,
    primaryCategoryId: v.primaryCategoryId,
    icon: v.icon,
    brandColor: v.brandColor,
    officialUrl: v.officialUrl,
    aliases: v.aliases,
    usageStatus: "primary",
    featured: true,
    displayOrder: 10,
    approvalStatus: "published",
    published: true,
    ...extra,
  };
}

const BASE_RECORDS: TechnologyRecord[] = [
  makeRecord("typescript", { displayOrder: 1, featured: true, relatedProjectIds: ["staffsphere"] }),
  makeRecord("nextjs", { displayOrder: 2, featured: true, relatedProjectIds: ["staffsphere"] }),
  makeRecord("react", { displayOrder: 3, featured: true, relatedProjectIds: ["staffsphere"] }),
  makeRecord("nodejs", { displayOrder: 4, featured: true, relatedProjectIds: ["staffsphere"] }),
  makeRecord("postgresql", {
    displayOrder: 5,
    featured: false,
    usageStatus: "regular",
    relatedProjectIds: ["staffsphere"],
  }),
  makeRecord("gsap", { displayOrder: 6, featured: false, usageStatus: "regular" }),
  makeRecord("lenis", { displayOrder: 7, featured: false, usageStatus: "familiar" }),
  makeRecord("python", { displayOrder: 8, featured: false, usageStatus: "regular" }),
  makeRecord("fastapi", { displayOrder: 9, featured: false, usageStatus: "project-based" }),
  makeRecord("docker", { displayOrder: 10, featured: false, usageStatus: "familiar" }),
  makeRecord("vercel", { displayOrder: 11, featured: false, usageStatus: "regular" }),
  makeRecord("figma", { displayOrder: 12, featured: false, usageStatus: "familiar" }),
];

const BASE_CAPABILITIES: EngineeringCapability[] = [
  {
    id: "cap-fullstack",
    slug: "full-stack",
    title: "Full-Stack Web Engineering",
    description: "End-to-end web architecture.",
    category: "frontend",
    technologyIds: ["typescript", "nextjs", "react", "nodejs", "postgresql"],
    relatedProjectIds: ["staffsphere"],
    displayOrder: 1,
    approvalStatus: "published",
    published: true,
  },
];

const BASE_RELATIONSHIPS: TechnologyRelationshipRecord[] = [
  {
    id: "rel-1",
    sourceId: "nextjs",
    targetId: "react",
    relationshipType: "framework-of",
    direction: "directed",
    scope: "general-technical",
    publicDescription: "Next.js builds on React.",
    relatedProjectIds: ["staffsphere"],
    relatedCapabilityIds: ["cap-fullstack"],
    displayPriority: 1,
    ownerApproved: true,
    published: true,
  },
  {
    id: "rel-2",
    sourceId: "typescript",
    targetId: "nextjs",
    relationshipType: "used-together",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription: "Typed Next.js routes and payloads.",
    relatedProjectIds: ["staffsphere"],
    relatedCapabilityIds: ["cap-fullstack"],
    displayPriority: 2,
    ownerApproved: true,
    published: true,
  },
  {
    id: "rel-3",
    sourceId: "gsap",
    targetId: "lenis",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "general-technical",
    publicDescription: "GSAP ScrollTrigger and Lenis share one ticker.",
    displayPriority: 3,
    ownerApproved: true,
    published: true,
  },
  {
    id: "rel-draft-hidden",
    sourceId: "python",
    targetId: "fastapi",
    relationshipType: "framework-of",
    direction: "directed",
    scope: "general-technical",
    publicDescription: "Unpublished draft edge.",
    ownerApproved: false,
    published: false,
  },
  {
    id: "rel-dev-specimen",
    sourceId: "docker",
    targetId: "nodejs",
    relationshipType: "related-technology",
    direction: "undirected",
    scope: "general-technical",
    publicDescription: "Dev specimen edge.",
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
];

describe("Technology Graph Validation & Selectors (Prompt 27 Section 91)", () => {
  it("validates graph nodes, unique IDs, self-links, duplicates, approval gates, and refs", () => {
    const skills = buildSkillsPageData({
      technologies: BASE_RECORDS,
      capabilities: BASE_CAPABILITIES,
      projectMap: PROJECT_MAP,
      experienceMap: new Map(),
      credentialMap: new Map(),
    });
    const graph = getTechnologyGraph({
      skillsData: skills,
      relationships: BASE_RELATIONSHIPS,
    });

    const badEdges: TechnologyRelationshipRecord[] = [
      {
        id: "dup-id",
        sourceId: "react",
        targetId: "nextjs",
        relationshipType: "used-together",
        direction: "undirected",
        scope: "general-technical",
        publicDescription: "First copy",
        ownerApproved: true,
        published: true,
      },
      {
        id: "dup-id",
        sourceId: "nextjs",
        targetId: "react",
        relationshipType: "used-together",
        direction: "undirected",
        scope: "general-technical",
        publicDescription: "Reversed duplicate undirected edge",
        ownerApproved: true,
        published: true,
      },
      {
        id: "self-loop",
        sourceId: "react",
        targetId: "react",
        relationshipType: "used-in-project",
        direction: "undirected",
        scope: "owner-verified",
        publicDescription: "",
        ownerApproved: false,
        published: true,
      },
      {
        id: "bad-refs",
        sourceId: "unknown-node",
        targetId: "react",
        relationshipType: "integrates-with",
        direction: "undirected",
        scope: "general-technical",
        publicDescription: "Missing source & unknown project/capability",
        relatedProjectIds: ["unpublished-project"],
        relatedCapabilityIds: ["missing-cap"],
        ownerApproved: true,
        published: true,
      },
    ];

    const issues = validateTechnologyGraph({
      nodes: [...graph.nodes, graph.nodes[0]!],
      relationships: badEdges,
      knownProjectIds: new Set(["staffsphere"]),
      knownCapabilityIds: new Set(["cap-fullstack"]),
    });

    assert.ok(issues.some((i) => i.scope === "node" && i.field === "id"));
    assert.ok(issues.some((i) => i.recordId === "dup-id" && i.field === "id"));
    assert.ok(issues.some((i) => i.recordId === "dup-id" && i.field === "sourceId"));
    assert.ok(issues.some((i) => i.recordId === "self-loop" && i.field === "targetId"));
    assert.ok(issues.some((i) => i.recordId === "self-loop" && i.field === "publicDescription"));
    assert.ok(issues.some((i) => i.recordId === "self-loop" && i.field === "ownerApproved"));
    assert.ok(issues.some((i) => i.recordId === "self-loop" && i.field === "relatedProjectIds"));
    assert.ok(issues.some((i) => i.recordId === "bad-refs" && i.field === "sourceId"));
    assert.ok(issues.some((i) => i.recordId === "bad-refs" && i.field === "relatedProjectIds"));
    assert.ok(issues.some((i) => i.recordId === "bad-refs" && i.field === "relatedCapabilityIds"));
  });

  it("filters drafts & devSpecimens, orders deterministically, and resolves all graph selectors", () => {
    const skills = buildSkillsPageData({
      technologies: BASE_RECORDS,
      capabilities: BASE_CAPABILITIES,
      projectMap: PROJECT_MAP,
      experienceMap: new Map(),
      credentialMap: new Map(),
    });
    const graph = getTechnologyGraph({
      skillsData: skills,
      relationships: BASE_RELATIONSHIPS,
      allowDevSpecimens: false,
    });

    assert.equal(getPublishedGraphNodes(graph).length, 12);
    assert.equal(getPublishedGraphEdges(graph).length, 3);
    assert.equal(getFeaturedGraphNodes(graph).length, 4);
    assert.deepEqual(getConnectedTechnologyIds(graph, "nextjs"), ["typescript", "react"]);
    assert.equal(getTechnologyNeighbors(graph, "nextjs").length, 2);
    assert.equal(getTechnologyRelationships(graph, "nextjs").length, 2);
    assert.equal(getRelationshipsByCategory(graph, "creative").length, 1);
    assert.equal(getRelationshipsByProject(graph, "staffsphere").length, 2);
    assert.equal(getRelationshipsByCapability(graph, "cap-fullstack").length, 2);

    const sub = getTechnologySubgraph(graph, {
      categoryId: "frontend",
      maxNodes: 2,
      preserveTechnologyId: "gsap",
    });
    assert.equal(sub.nodes.length, 2);
    assert.equal(sub.isTruncated, true);
    assert.ok(sub.nodes.some((n) => n.id === "gsap"));

    const summary = getTechnologyGraphSummary(graph);
    assert.equal(summary.totalNodes, 12);
    assert.equal(summary.totalRelationships, 3);
    assert.equal(summary.projectCount, 1);
    assert.equal(summary.capabilityCount, 1);
  });

  it("handles deep-link resolution, view normalization, and multi-reason pause priority", () => {
    const skills = buildSkillsPageData({
      technologies: BASE_RECORDS,
      capabilities: BASE_CAPABILITIES,
      projectMap: PROJECT_MAP,
      experienceMap: new Map(),
      credentialMap: new Map(),
    });
    const graph = getTechnologyGraph({ skillsData: skills, relationships: BASE_RELATIONSHIPS });

    assert.equal(resolveDeepLinkedTechnologyId(graph, "React"), "react");
    assert.equal(resolveDeepLinkedTechnologyId(graph, "non-existent"), null);
    assert.equal(normalizeEcosystemViewParam("connections"), "connections");
    assert.equal(normalizeEcosystemViewParam("invalid", "list"), "list");

    const basePause = {
      pausedByUser: false,
      isHovered: false,
      isFocused: false,
      hasSelection: false,
      isOffscreen: false,
      isDocumentHidden: false,
      isNavigationOpen: false,
      isModalOpen: false,
      isRouteTransitioning: false,
      isReducedMotion: false,
      isModeSwitching: false,
      viewMode: "orbit" as const,
    };

    assert.equal(shouldOrbitRun(resolveActivePauseReasons(basePause)), true);

    const multi = resolveActivePauseReasons({
      ...basePause,
      pausedByUser: true,
      isFocused: true,
      isReducedMotion: true,
    });
    assert.equal(shouldOrbitRun(multi), false);
    assert.ok(multi.includes("reduced-motion"));
    assert.ok(multi.includes("user"));
    assert.ok(multi.includes("focus"));
    assert.equal(multi[0], "reduced-motion");
  });
});

describe("Deterministic Orbital, Cluster, Collision & Connection Geometry", () => {
  it("computes exact circular & elliptical orbital positions and zero collisions across dense graphs", () => {
    const posCircle = computeOrbitNodePosition({
      centerX: 400,
      centerY: 300,
      radiusX: 100,
      radiusY: 100,
      angleRad: 0,
    });
    assert.deepEqual(posCircle, { x: 500, y: 300 });

    const posEllipse = computeOrbitNodePosition({
      centerX: 400,
      centerY: 300,
      radiusX: 160,
      radiusY: 100,
      angleRad: Math.PI / 2,
    });
    assert.deepEqual(posEllipse, { x: 400, y: 400 });

    const desktopRings = computeResponsiveRingRadii({ width: 960, height: 700 });
    assert.equal(desktopRings.length, 3);
    assert.ok(
      desktopRings[0]!.radiusY < desktopRings[1]!.radiusY &&
        desktopRings[1]!.radiusY < desktopRings[2]!.radiusY
    );
    const tabletRings = computeResponsiveRingRadii({ width: 720, height: 520 });
    assert.equal(tabletRings.length, 2);
    const mobileRings = computeResponsiveRingRadii({ width: 350, height: 368 });
    assert.equal(mobileRings.length, 1);
    assert.ok(computeMinRingRadius(8, 28, 16) > 80);

    // Dense 20-node orbit collision stress check (desktop) + 8-node compact mobile check
    const all20 = (Object.keys(TECHNOLOGIES) as (keyof typeof TECHNOLOGIES)[]).map((k, idx) =>
      makeRecord(k, { displayOrder: idx + 1, featured: idx < 6 })
    );
    const skills20 = buildSkillsPageData({
      technologies: all20,
      capabilities: BASE_CAPABILITIES,
      projectMap: PROJECT_MAP,
      experienceMap: new Map(),
      credentialMap: new Map(),
    });
    const graph20 = getTechnologyGraph({ skillsData: skills20, relationships: BASE_RELATIONSHIPS });

    const orbitDesktop = computeOrbitLayout(graph20.nodes, { width: 960, height: 700 });
    assert.equal(orbitDesktop.placements.length, 20);
    assert.equal(detectNodeCollisions(orbitDesktop.placements, 8).length, 0);

    const orbitMobile = computeOrbitLayout(graph20.nodes.slice(0, 8), { width: 350, height: 368 });
    assert.equal(orbitMobile.placements.length, 8);
    assert.equal(detectNodeCollisions(orbitMobile.placements, 8).length, 0);

    // Boundary check
    const clamped = clampPointToBounds(-50, 999, { width: 800, height: 600 }, 40, 40);
    assert.deepEqual(clamped, { x: 40, y: 560 });
  });

  it("computes deterministic zero-collision category clusters and boundary-clipped SVG paths", () => {
    const skills = buildSkillsPageData({
      technologies: BASE_RECORDS,
      capabilities: BASE_CAPABILITIES,
      projectMap: PROJECT_MAP,
      experienceMap: new Map(),
      credentialMap: new Map(),
    });
    const graph = getTechnologyGraph({ skillsData: skills, relationships: BASE_RELATIONSHIPS });

    const runA = computeClusterLayout(graph.nodes, { width: 920, height: 640 });
    const runB = computeClusterLayout(graph.nodes, { width: 920, height: 640 });

    assert.deepEqual(runA.placements, runB.placements);
    assert.ok(runA.anchors.length >= 4);
    assert.equal(detectNodeCollisions(runA.placements, 10).length, 0);

    const src = { id: "a", x: 200, y: 200, radius: 30 };
    const dst = { id: "b", x: 520, y: 360, radius: 30 };
    const pathA = computeConnectionPath({ id: "rel-1", source: src, target: dst });
    const pathB = computeConnectionPath({ id: "rel-1", source: src, target: dst });

    assert.equal(pathA.d, pathB.d);
    assert.ok(pathA.d.startsWith("M "));
    assert.ok(pathA.d.includes(" Q "));
    assert.ok(pathA.approxLength > 200);
    // Verify path starts outside source boundary rather than at icon center
    assert.ok(Math.hypot(pathA.startX - src.x, pathA.startY - src.y) >= src.radius);
    assert.ok(Math.hypot(pathA.endX - dst.x, pathA.endY - dst.y) >= dst.radius);
  });
});
