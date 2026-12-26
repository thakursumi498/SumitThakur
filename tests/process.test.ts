import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { processConfig, processMotionConfig } from "@/config/process";
import {
  applyServiceProcessContext,
  buildProcessPageData,
  buildProcessStageAnchorId,
  clampProcessProgress,
  getAllProcessStages,
  getNextProcessStage,
  getPreviousProcessStage,
  getProcessStageById,
  getProcessStageBySlug,
  getProcessStagesForService,
  getPublishedProcessStages,
  getStageActivities,
  getStageCapabilities,
  getStageDeliverables,
  getStageProjects,
  getStageTechnologies,
  resolveActiveProcessStageIndex,
  resolveStageVisual,
} from "@/lib/process/selectors";
import { isSafeProcessMediaSrc, validateProcessRegistry } from "@/lib/process/validation";
import type {
  CollaborationPrincipleRecord,
  EngineeringPrincipleRecord,
  ProcessStageRecord,
  ServiceProcessVariationRecord,
} from "@/types/process";
import type { ServiceCapabilitySource } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

const SAMPLE_STAGES: readonly ProcessStageRecord[] = [
  {
    id: "define",
    slug: "define",
    title: "Define",
    shortTitle: "Define",
    summary: "Clarifying scope and technical approach.",
    description: "Turning understood requirements into practical engineering structure.",
    displayOrder: 2,
    publicationStatus: "published",
    nextStageIds: ["develop"],
    relatedServiceIds: ["full-stack", "ai"],
    relatedTechnologyIds: ["typescript", "nextjs"],
    activities: [
      {
        id: "a2",
        title: "Architecture Outline",
        description: "Plan boundaries.",
        displayOrder: 2,
        tier: "typical",
      },
      {
        id: "a1",
        title: "Scope Clarity",
        description: "Group priorities.",
        displayOrder: 1,
        tier: "typical",
      },
    ],
    potentialDeliverables: [
      {
        id: "d1",
        title: "Implementation Plan",
        description: "Scoped plan.",
        displayOrder: 1,
        tier: "typical",
      },
    ],
  },
  {
    id: "discover",
    slug: "discover",
    title: "Discover",
    shortTitle: "Discover",
    summary: "Understanding the problem space.",
    description: "Reviewing goals, users, and constraints.",
    displayOrder: 1,
    publicationStatus: "published",
    nextStageIds: ["define"],
    relatedServiceIds: ["full-stack", "ai"],
    relatedCapabilityIds: ["cap-fs"],
    relatedProjectIds: ["staffsphere"],
    visual: {
      id: "v-img-missing",
      type: "approved-image",
      src: "/images/process/missing-on-disk.webp",
      alt: "Missing image",
      width: 1200,
      height: 750,
      accessibleSummary: "Missing disk image test",
      isIllustrative: false,
      publicationStatus: "published",
    },
  },
  {
    id: "develop",
    slug: "develop",
    title: "Develop",
    shortTitle: "Develop",
    summary: "Building maintainable software.",
    description: "Implementing typed interfaces and server routes.",
    displayOrder: 3,
    publicationStatus: "published",
    relatedServiceIds: ["full-stack"],
    visual: {
      id: "v-arch",
      type: "architecture-diagram",
      nodes: [
        { id: "ui", label: "UI" },
        { id: "api", label: "API" },
      ],
      connections: [{ from: "ui", to: "api" }],
      accessibleSummary: "UI connected to API.",
      isIllustrative: true,
      publicationStatus: "published",
    },
  },
  {
    id: "draft-stage",
    slug: "draft-stage",
    title: "Hidden Draft Stage",
    shortTitle: "Hidden",
    summary: "Should not be public.",
    description: "Internal draft.",
    displayOrder: 4,
    publicationStatus: "pending-approval",
    privateNotes: "SECRET_PROCESS_INTERNAL_NOTE",
  },
  {
    id: "specimen-stage",
    slug: "specimen-stage",
    title: "Dev Specimen Stage",
    shortTitle: "Specimen",
    summary: "Only visible when allowDevSpecimens is true.",
    description: "Dev fixture.",
    displayOrder: 5,
    publicationStatus: "published",
    devSpecimen: true,
  },
];

const SAMPLE_VARIATIONS: readonly ServiceProcessVariationRecord[] = [
  {
    id: "var-ai",
    serviceId: "ai",
    serviceLabel: "AI Workflows",
    summary: "Focused discovery and definition flow.",
    excludedStageIds: ["develop"],
    stageOverrides: {
      define: {
        summary: "AI-scoped workflow boundaries and guardrails.",
        extraActivities: [
          {
            id: "ai-act",
            title: "Prompt & Guardrail Design",
            description: "Scoped evaluation examples.",
            displayOrder: 3,
            tier: "optional",
          },
        ],
      },
    },
    publicationStatus: "published",
  },
];

describe("Canonical Process Registry Validation (Prompt 29 Section 94)", () => {
  it("flags duplicate IDs/slugs, bad displayOrder, prohibited claims, bad diagram node refs, self-links, and unknown refs", () => {
    const badStages: readonly ProcessStageRecord[] = [
      {
        id: "dup",
        slug: "Bad_Slug",
        title: "Stage A",
        shortTitle: "A",
        summary: "Includes guaranteed zero bugs and unlimited meetings.",
        description: "Promises 100% Lighthouse scores.",
        displayOrder: -2,
        publicationStatus: "published",
        nextStageIds: ["dup", "missing-stage"],
        relatedServiceIds: ["unknown-service"],
        relatedCapabilityIds: ["unknown-cap"],
        relatedTechnologyIds: ["not-a-tech"],
        relatedProjectIds: ["unknown-proj"],
        activities: [
          { id: "a1", title: "Act", description: "Desc", displayOrder: 1, tier: "typical" },
          {
            id: "a1",
            title: "Dup Act",
            description: "Desc",
            displayOrder: 2,
            tier: "invalid" as "typical",
          },
        ],
        visual: {
          id: "v-bad",
          type: "architecture-diagram",
          nodes: [
            { id: "n1", label: "Node 1" },
            { id: "n1", label: "Dup Node" },
          ],
          connections: [
            { from: "n1", to: "n1" },
            { from: "n1", to: "missing-node" },
          ],
          accessibleSummary: "",
          isIllustrative: true,
          publicationStatus: "published",
        },
      },
      {
        id: "dup",
        slug: "Bad_Slug",
        title: "",
        shortTitle: "B",
        summary: "",
        description: "",
        displayOrder: 1,
        publicationStatus: "invalid" as "published",
      },
    ];

    const issues = validateProcessRegistry({
      stages: badStages,
      variations: [
        {
          id: "v1",
          serviceId: "unknown-service",
          serviceLabel: "Unknown",
          summary: "Sum",
          includedStageIds: ["nonexistent-stage"],
          publicationStatus: "published",
        },
      ],
      knownServiceIds: new Set(["full-stack"]),
      knownCapabilityIds: new Set(["cap-fs"]),
      knownProjectIds: new Set(["staffsphere"]),
    });

    const msgs = issues.map((i) => i.message);
    assert.ok(msgs.some((m) => m.includes("Duplicate process stage ID")));
    assert.ok(msgs.some((m) => m.includes("kebab-case")));
    assert.ok(msgs.some((m) => m.includes("non-negative finite")));
    assert.ok(msgs.some((m) => m.includes("Unsupported commercial promise")));
    assert.ok(msgs.some((m) => m.includes("Duplicate activity ID")));
    assert.ok(msgs.some((m) => m.includes("Duplicate diagram node ID")));
    assert.ok(msgs.some((m) => m.includes("Self-referencing diagram connection")));
    assert.ok(msgs.some((m) => m.includes("unknown diagram node")));
    assert.ok(msgs.some((m) => m.includes("cannot reference itself in nextStageIds")));
    assert.ok(msgs.some((m) => m.includes("Unknown nextStageId")));
    assert.ok(msgs.some((m) => m.includes("Unknown service reference")));
    assert.ok(msgs.some((m) => m.includes("Unknown technology reference")));
    assert.ok(msgs.some((m) => m.includes("Variation references unknown stage")));

    assert.equal(isSafeProcessMediaSrc("/images/process/diagram.webp", "image"), true);
    assert.equal(isSafeProcessMediaSrc("/images/../secret.png", "image"), false);
    assert.equal(isSafeProcessMediaSrc("https://evil.example/a.png", "image"), false);
    assert.equal(isSafeProcessMediaSrc("/videos/process/demo.mp4", "video"), true);
  });
});

describe("Process Selectors, Context Variations, Active Stage & Clamping", () => {
  it("excludes drafts & devSpecimens, orders deterministically, resolves refs, and degrades missing disk images", () => {
    assert.equal(getAllProcessStages(SAMPLE_STAGES).length, 5);
    const pub = getPublishedProcessStages(SAMPLE_STAGES);
    assert.deepEqual(
      pub.map((s) => s.id),
      ["discover", "define", "develop"]
    );

    assert.equal(getProcessStageById(SAMPLE_STAGES, "draft-stage"), undefined);
    assert.equal(getProcessStageBySlug(SAMPLE_STAGES, " DEFINE ")?.id, "define");
    assert.equal(getNextProcessStage(SAMPLE_STAGES, "discover")?.id, "define");
    assert.equal(getNextProcessStage(SAMPLE_STAGES, "develop"), null);
    assert.equal(getPreviousProcessStage(SAMPLE_STAGES, "define")?.id, "discover");
    assert.equal(getPreviousProcessStage(SAMPLE_STAGES, "discover"), null);

    // Activities sorted deterministically by displayOrder
    assert.deepEqual(
      getStageActivities(pub[1]!).map((a) => a.id),
      ["a1", "a2"]
    );
    assert.equal(getStageDeliverables(pub[1]!).length, 1);

    // Service filtering respects variations
    assert.deepEqual(
      getProcessStagesForService(SAMPLE_STAGES, "ai", SAMPLE_VARIATIONS).map((s) => s.id),
      ["discover", "define"]
    );

    const caps = new Map<string, ServiceCapabilitySource>([
      ["cap-fs", { id: "cap-fs", title: "Full-Stack", description: "Web engineering." }],
    ]);
    const projs = new Map<string, TechnologyRelatedProject>([
      [
        "staffsphere",
        {
          id: "staffsphere",
          slug: "staffsphere",
          title: "StaffSphere",
          category: "SaaS",
          href: "/work/staffsphere",
          thumbnailSrc: null,
        },
      ],
    ]);

    assert.equal(getStageCapabilities(pub[0]!, caps).length, 1);
    assert.equal(getStageProjects(pub[0]!, projs).length, 1);
    assert.equal(getStageTechnologies(pub[1]!, undefined, true).length, 2);

    // Missing disk image falls back to typography visual
    const resolvedVis = resolveStageVisual(pub[0]!, { mediaExistsCheck: () => false });
    assert.equal(resolvedVis.type, "typography");
  });

  it("handles anchors, progress clamping, active stage detection, service context overrides, single-stage & empty states", () => {
    assert.equal(buildProcessStageAnchorId("discover"), "process-discover");
    assert.equal(clampProcessProgress(-0.5), 0);
    assert.equal(clampProcessProgress(1.8), 1);
    assert.equal(clampProcessProgress(Number.NaN), 0);
    assert.equal(clampProcessProgress(0.45), 0.45);

    const tops = [400, 1100, 1900, 2600];
    assert.equal(resolveActiveProcessStageIndex(tops, 0, 900, 0.42, false), 0);
    assert.equal(resolveActiveProcessStageIndex(tops, 850, 900, 0.42, false), 1);
    assert.equal(resolveActiveProcessStageIndex(tops, 1600, 900, 0.42, false), 2);
    assert.equal(resolveActiveProcessStageIndex(tops, 2400, 900, 0.42, true), 3);

    const eng: readonly EngineeringPrincipleRecord[] = [
      {
        id: "e1",
        title: "Typed",
        description: "Strict types.",
        displayOrder: 1,
        publicationStatus: "published",
      },
    ];
    const col: readonly CollaborationPrincipleRecord[] = [
      {
        id: "c1",
        title: "Clear",
        description: "Clear updates.",
        displayOrder: 1,
        publicationStatus: "published",
      },
    ];

    const pageData = buildProcessPageData({
      stages: SAMPLE_STAGES,
      variations: SAMPLE_VARIATIONS,
      engineeringPrinciples: eng,
      collaborationPrinciples: col,
      mediaExistsCheck: () => false,
    });

    assert.equal(pageData.totalPublishedStages, 3);
    assert.equal(pageData.hasPublishedContent, true);
    assert.equal(pageData.stages[0]?.formattedNumber, "01");
    assert.equal(pageData.stages[0]?.visual.type, "typography");

    // Apply AI service context variation
    const aiContext = applyServiceProcessContext(pageData.stages, pageData.variations, "ai");
    assert.deepEqual(
      aiContext.stages.map((s) => s.id),
      ["discover", "define"]
    );
    assert.equal(aiContext.stages[1]?.summary, "AI-scoped workflow boundaries and guardrails.");
    assert.equal(aiContext.stages[1]?.activities.length, 3);

    // Single-stage & empty collections
    const single = buildProcessPageData({ stages: [SAMPLE_STAGES[1]!] });
    assert.equal(single.totalPublishedStages, 1);
    assert.equal(single.hasPublishedContent, true);

    const empty = buildProcessPageData({ stages: [SAMPLE_STAGES[3]!] });
    assert.equal(empty.totalPublishedStages, 0);
    assert.equal(empty.hasPublishedContent, false);

    // Config invariants
    assert.equal(processConfig.layout.mode, "sticky-navigation");
    assert.equal(processConfig.layout.stickyVisualEnabled, false);
    assert.ok(
      processMotionConfig.activationRatio >= 0.35 && processMotionConfig.activationRatio <= 0.55
    );
  });
});
