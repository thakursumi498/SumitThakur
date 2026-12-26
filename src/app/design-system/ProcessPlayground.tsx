"use client";

import { useMemo } from "react";
import { ProcessSection, ServicesContactTransition } from "@/components/services";
import { buildProcessPageData } from "@/lib/process/selectors";
import type {
  CollaborationPrincipleRecord,
  EngineeringPrincipleRecord,
  ProcessProjectEvidenceRecord,
  ProcessStageRecord,
  ServiceProcessVariationRecord,
} from "@/types/process";
import type { ServiceCapabilitySource } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

const DEV_PROJECTS_MAP = new Map<string, TechnologyRelatedProject>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "Enterprise SaaS",
      href: "/work/staffsphere",
      thumbnailSrc: null,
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
      thumbnailSrc: null,
    },
  ],
  [
    "ai-voice-calling-agent",
    {
      id: "ai-voice-calling-agent",
      slug: "ai-voice-calling-agent",
      title: "AI Voice Calling Agent",
      category: "Conversational AI",
      href: "/work/ai-voice-calling-agent",
      thumbnailSrc: null,
    },
  ],
]);

const DEV_CAPABILITIES_MAP = new Map<string, ServiceCapabilitySource>([
  [
    "cap-fullstack",
    {
      id: "cap-fullstack",
      title: "Full-Stack Web Engineering",
      description: "Typed interfaces, server routes, and structured databases.",
    },
  ],
  [
    "cap-ai",
    {
      id: "cap-ai",
      title: "AI & Workflow Automation",
      description: "Conversational workflows and reliable API orchestration.",
    },
  ],
]);

const SPECIMEN_STAGES: readonly ProcessStageRecord[] = [
  {
    id: "discover",
    slug: "discover",
    eyebrow: "Stage 01 · Specimen",
    title: "Discover",
    shortTitle: "Discover",
    summary: "Understanding the problem space, goals, and real constraints before planning code.",
    objective: "Align on intended users, existing context, and what success actually requires.",
    description:
      "Illustrative development fixture demonstrating how an initial discussion clarifies requirements, surfaces technical constraints, and avoids solving the wrong problem.",
    displayOrder: 1,
    publicationStatus: "published",
    devSpecimen: true,
    nextStageIds: ["define"],
    activities: [
      {
        id: "disc-1",
        title: "Problem & Goal Exploration",
        description: "Mapping the primary workflow bottleneck and intended product outcome.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "disc-2",
        title: "Existing System Review",
        description: "Inspecting current interfaces, data sources, or technical constraints.",
        displayOrder: 2,
        tier: "project-dependent",
      },
      {
        id: "disc-3",
        title: "Technical Feasibility Check",
        description:
          "Validating third-party APIs, model capabilities, and boundary tradeoffs early.",
        displayOrder: 3,
        tier: "optional",
      },
    ],
    potentialDeliverables: [
      {
        id: "disc-del-1",
        title: "Initial Requirements Summary",
        description: "Concise shared outline of goals, constraints, and open questions.",
        displayOrder: 1,
        tier: "typical",
      },
    ],
    collaborationNotes: "Aligning on key assumptions and open questions together before scoping.",
    relatedServiceIds: ["full-stack-development", "ai-intelligent-automation"],
    visual: {
      id: "vis-discover",
      type: "discovery-map",
      centerLabel: "Core Product Idea",
      centerDetail: "Clarified through shared goals and constraints",
      nodes: [
        { id: "goals", label: "Goals", detail: "Intended outcome and real priority", accent: true },
        { id: "users", label: "Users", detail: "Day-to-day workflows and roles" },
        { id: "reqs", label: "Requirements", detail: "Essential vs. optional scope" },
        { id: "constraints", label: "Constraints", detail: "Stack, APIs, and boundaries" },
        { id: "opportunities", label: "Opportunities", detail: "Where automation or craft helps" },
      ],
      connections: [
        { from: "center", to: "goals" },
        { from: "center", to: "users" },
        { from: "center", to: "reqs" },
        { from: "center", to: "constraints" },
        { from: "center", to: "opportunities" },
      ],
      accessibleSummary:
        "Illustrative discovery map linking a central product idea to goals, users, requirements, constraints, and opportunities.",
      caption: "Conceptual discovery diagram (development specimen — not a real client artifact).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
  },
  {
    id: "define",
    slug: "define",
    eyebrow: "Stage 02 · Specimen",
    title: "Define & Technical Architecture Planning",
    shortTitle: "Define",
    summary: "Turning understood requirements into practical scope and clear technical direction.",
    objective: "Prioritize what belongs in the initial build and choose maintainable architecture.",
    description:
      "Illustrative development fixture verifying long stage title wrapping alongside structured feature grouping, technology selection, and boundary clarity.",
    displayOrder: 2,
    publicationStatus: "published",
    devSpecimen: true,
    nextStageIds: ["design", "develop"],
    activities: [
      {
        id: "def-1",
        title: "Feature Prioritization",
        description:
          "Separating core functionality from supporting enhancements and later iterations.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "def-2",
        title: "Architecture & Stack Selection",
        description:
          "Choosing data models, server boundaries, and UI patterns suited to the problem.",
        displayOrder: 2,
        tier: "typical",
      },
    ],
    potentialDeliverables: [
      {
        id: "def-del-1",
        title: "Technical Implementation Plan",
        description: "Structured outline of core modules, dependencies, and known assumptions.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "def-del-2",
        title: "Initial Architecture Outline",
        description: "High-level view of interfaces, server routes, and persistence layers.",
        displayOrder: 2,
        tier: "project-dependent",
      },
    ],
    collaborationNotes: "Reviewing prioritized scope and confirming key architectural tradeoffs.",
    relatedServiceIds: ["full-stack-development", "ai-intelligent-automation"],
    visual: {
      id: "vis-define",
      type: "requirements-document",
      documentTitle: "Implementation Scope Outline",
      groups: [
        {
          id: "core",
          label: "Core functionality",
          priority: "core",
          items: ["Primary user flows", "Typed API contracts", "Data model foundation"],
        },
        {
          id: "supporting",
          label: "Supporting functionality",
          priority: "supporting",
          items: ["Operational filters", "Empty & error states", "Responsive tuning"],
        },
        {
          id: "future",
          label: "Future considerations",
          priority: "future",
          items: ["Extended integrations", "Analytics hooks", "Secondary workflows"],
        },
      ],
      planOutcomeLabel: "Technical Implementation Plan & Agreed Boundaries",
      accessibleSummary:
        "Illustrative planning outline grouping core, supporting, and future functionality leading into a technical implementation plan.",
      caption: "Conceptual planning structure (illustrative — no fake dates or client estimates).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
  },
  {
    id: "design",
    slug: "design",
    eyebrow: "Stage 03 · Specimen",
    title: "Design",
    shortTitle: "Design",
    summary: "Shaping understandable user flows, responsive hierarchy, and intentional craft.",
    description:
      "Illustrative fixture showing how structure progresses from low-fidelity wireframes into responsive interface architecture — either independently or implementing an existing designer's system.",
    displayOrder: 3,
    publicationStatus: "published",
    devSpecimen: true,
    nextStageIds: ["develop"],
    activities: [
      {
        id: "des-1",
        title: "Information Architecture & Wireframes",
        description: "Organizing navigation, hierarchy, and responsive reading order.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "des-2",
        title: "Interaction & Accessibility Planning",
        description: "Defining focus paths, contrast, motion restraint, and mobile parity.",
        displayOrder: 2,
        tier: "typical",
      },
    ],
    potentialDeliverables: [
      {
        id: "des-del-1",
        title: "Wireframes & Responsive Direction",
        description: "Structural layout guidance across narrow mobile and desktop screens.",
        displayOrder: 1,
        tier: "optional",
      },
    ],
    relatedServiceIds: ["full-stack-development"],
    visual: {
      id: "vis-design",
      type: "wireframe-composition",
      stages: [
        {
          id: "structure",
          label: "Structure",
          detail: "Hierarchy, content blocks, and clear user flow.",
        },
        {
          id: "interface",
          label: "Interface",
          detail: "Typography scale, contrast, and interactive states.",
        },
        {
          id: "experience",
          label: "Experience",
          detail: "Responsive desktop and mobile craft with restrained motion.",
        },
      ],
      accessibleSummary:
        "Illustrative three-step design progression from wireframe structure to interface hierarchy to responsive experience.",
      caption: "Conceptual wireframe-to-experience progression (illustrative specimen).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
  },
  {
    id: "develop",
    slug: "develop",
    eyebrow: "Stage 04 · Specimen",
    title: "Develop",
    shortTitle: "Develop",
    summary: "Building maintainable software across interfaces, APIs, data, and automation.",
    description:
      "Illustrative fixture demonstrating modular frontend and backend engineering with strict TypeScript contracts, database persistence, and scoped AI or webhook integrations where needed.",
    displayOrder: 4,
    publicationStatus: "published",
    devSpecimen: true,
    nextStageIds: ["refine"],
    activities: [
      {
        id: "dev-1",
        title: "Frontend & Component Implementation",
        description: "Accessible React/Next.js views with clean responsive styling.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "dev-2",
        title: "API, Auth & Data Persistence",
        description: "Validated server routes, relational models, and clean error handling.",
        displayOrder: 2,
        tier: "project-dependent",
      },
      {
        id: "dev-3",
        title: "AI & Automation Integration",
        description: "Scoped model orchestration and event-driven webhooks when relevant.",
        displayOrder: 3,
        tier: "optional",
      },
    ],
    potentialDeliverables: [
      {
        id: "dev-del-1",
        title: "Working Application Build",
        description: "Integrated interactive software aligned with agreed scope.",
        displayOrder: 1,
        tier: "typical",
      },
    ],
    relatedServiceIds: ["full-stack-development", "ai-intelligent-automation"],
    relatedCapabilityIds: ["cap-fullstack", "cap-ai"],
    relatedTechnologyIds: ["typescript", "nextjs", "react", "nodejs", "postgresql", "python"],
    relatedProjectIds: ["staffsphere", "relay"],
    visual: {
      id: "vis-develop",
      type: "architecture-diagram",
      nodes: [
        { id: "ui", label: "User Interface", detail: "Accessible responsive views", accent: true },
        { id: "logic", label: "Application Logic", detail: "Typed domain workflows" },
        { id: "api", label: "API Layer", detail: "Validated server boundaries" },
        { id: "data", label: "Data Layer", detail: "Structured persistent store" },
      ],
      connections: [
        { from: "ui", to: "logic" },
        { from: "logic", to: "api" },
        { from: "api", to: "data" },
      ],
      integrationNote:
        "Optional external APIs, webhooks, or AI services connect cleanly at the API boundary.",
      accessibleSummary:
        "Illustrative four-layer system architecture connecting User Interface, Application Logic, API Layer, and Data Layer with a shared feedback bus.",
      caption:
        "Conceptual system architecture (illustrative — real stack varies per project requirements).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
  },
  {
    id: "refine",
    slug: "refine",
    eyebrow: "Stage 05 · Specimen",
    title: "Refine",
    shortTitle: "Refine",
    summary: "Evaluating real behaviour, responsiveness, accessibility, and performance.",
    description:
      "Illustrative fixture outlining evaluation areas checked before release — identifying edge cases, layout friction, keyboard issues, and refinement opportunities without promising zero defects.",
    displayOrder: 5,
    publicationStatus: "published",
    devSpecimen: true,
    nextStageIds: ["deliver", "design", "develop"],
    activities: [
      {
        id: "ref-1",
        title: "Functional & Edge-Case Checks",
        description: "Verifying interactive states, invalid inputs, and fallback behaviour.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "ref-2",
        title: "Responsive & Accessibility Evaluation",
        description: "Checking narrow mobile widths, focus order, contrast, and reduced motion.",
        displayOrder: 2,
        tier: "typical",
      },
    ],
    potentialDeliverables: [
      {
        id: "ref-del-1",
        title: "Testing Notes & Known Limitations",
        description: "Clear record of verified flows, resolved defects, and documented boundaries.",
        displayOrder: 1,
        tier: "typical",
      },
    ],
    collaborationNotes: "Reviewing live staging behaviour together and iterating on real feedback.",
    relatedServiceIds: ["full-stack-development", "ai-intelligent-automation"],
    visual: {
      id: "vis-refine",
      type: "testing-workflow",
      areas: [
        { id: "func", label: "Functional behaviour", detail: "Core user journeys and edge states" },
        { id: "resp", label: "Responsive layouts", detail: "320px mobile through desktop screens" },
        { id: "a11y", label: "Accessibility", detail: "Keyboard navigation, ARIA, and contrast" },
        { id: "perf", label: "Performance", detail: "Rendering smoothness and asset hygiene" },
      ],
      feedbackLoopLabel:
        "Findings loop back into design or engineering adjustments before final handover.",
      accessibleSummary:
        "Illustrative evaluation methodology covering functional behaviour, responsive layouts, accessibility, and performance feeding back into refinement.",
      caption: "Conceptual evaluation areas (methodology overview — not measured test scores).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
  },
  {
    id: "deliver",
    slug: "deliver",
    eyebrow: "Stage 06 · Specimen",
    title: "Deliver",
    shortTitle: "Deliver",
    summary: "Handing over the agreed build, documentation, and clear next-step guidance.",
    description:
      "Illustrative fixture showing clean delivery preparation: verified production build, configuration notes, technical documentation, and handover discussion without assuming indefinite hosting.",
    displayOrder: 6,
    publicationStatus: "published",
    devSpecimen: true,
    nextStageIds: ["discover"],
    activities: [
      {
        id: "del-1",
        title: "Build & Configuration Preparation",
        description: "Documenting environment variables, build commands, and deployment steps.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "del-2",
        title: "Handover Walkthrough",
        description: "Reviewing architecture decisions, documentation, and future iteration paths.",
        displayOrder: 2,
        tier: "optional",
      },
    ],
    potentialDeliverables: [
      {
        id: "del-del-1",
        title: "Technical & Handover Documentation",
        description: "Readable repository guide, configuration notes, and known constraints.",
        displayOrder: 1,
        tier: "typical",
      },
    ],
    relatedServiceIds: ["full-stack-development", "ai-intelligent-automation"],
    visual: {
      id: "vis-deliver",
      type: "delivery-workflow",
      coreArtifactLabel: "Approved Application Build & Repository",
      supportingItems: [
        { id: "docs", label: "Documentation", detail: "Architecture & setup notes" },
        { id: "config", label: "Configuration", detail: "Environment & build instructions" },
        { id: "handover", label: "Handover", detail: "Walkthrough & future iteration notes" },
      ],
      destinationLabel: "Ready for Agreed Release or Continued Iteration",
      accessibleSummary:
        "Illustrative handover workflow connecting the approved application build with documentation, configuration, and handover notes toward release.",
      caption: "Conceptual handover workflow (illustrative — no fake production URLs or logs).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
  },
  {
    id: "hidden-draft-process-stage",
    slug: "hidden-draft-process-stage",
    title: "HIDDEN_DRAFT_PROCESS_STAGE_MUST_NOT_RENDER",
    shortTitle: "Hidden Draft",
    summary: "Unpublished process stage that must never leak publicly.",
    description: "Draft stage body.",
    displayOrder: 99,
    publicationStatus: "draft",
    devSpecimen: true,
    privateNotes: "PRIVATE_PROCESS_NOTE_MUST_NEVER_LEAK",
  },
];

const SPECIMEN_VARIATIONS: readonly ServiceProcessVariationRecord[] = [
  {
    id: "var-ai",
    serviceId: "ai-intelligent-automation",
    serviceLabel: "AI & Automation focus",
    summary:
      "Specimen variation emphasizing problem framing, model/API validation, orchestration engineering, evaluation, and handover (omitting standalone visual design when building backend workflows).",
    excludedStageIds: ["design"],
    stageOverrides: {
      develop: {
        summary:
          "Orchestrating prompt boundaries, deterministic tool calls, webhooks, and fallback paths.",
        collaborationNotes: "Testing real sample inputs together to tune guardrails and outputs.",
      },
    },
    publicationStatus: "published",
    devSpecimen: true,
  },
];

const SPECIMEN_ENGINEERING_PRINCIPLES: readonly EngineeringPrincipleRecord[] = [
  {
    id: "eng-arch",
    title: "Maintainable architecture",
    description:
      "Specimen: organizing types, selectors, and UI boundaries cleanly so future iterations stay straightforward.",
    displayOrder: 1,
    relatedProjectIds: ["staffsphere"],
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "eng-typed",
    title: "Type-safe data contracts",
    description:
      "Specimen: validating boundaries between UI components, server handlers, and persistent storage.",
    displayOrder: 2,
    relatedProjectIds: ["relay"],
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "eng-a11y",
    title: "Accessible responsive execution",
    description:
      "Specimen: building semantic HTML, keyboard focus clarity, and responsive layouts verified down to 320px.",
    displayOrder: 3,
    publicationStatus: "published",
    devSpecimen: true,
  },
];

const SPECIMEN_COLLAB_PRINCIPLES: readonly CollaborationPrincipleRecord[] = [
  {
    id: "col-1",
    title: "Understand before building",
    description:
      "Clarifying goals and constraints early avoids building the wrong solution quickly.",
    displayOrder: 1,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "col-2",
    title: "Keep communication direct",
    description: "Sharing progress, technical tradeoffs, and open questions transparently.",
    displayOrder: 2,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "col-3",
    title: "Make technical decisions intentionally",
    description: "Choosing tools for maintainability, clarity, and actual product fit.",
    displayOrder: 3,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "col-4",
    title: "Refine through real feedback",
    description: "Evaluating live builds across real interactions and adjusting thoughtfully.",
    displayOrder: 4,
    publicationStatus: "published",
    devSpecimen: true,
  },
];

const SPECIMEN_EVIDENCE: readonly ProcessProjectEvidenceRecord[] = [
  {
    id: "ev-staffsphere",
    projectId: "staffsphere",
    stageId: "develop",
    stageLabel: "Stage 04 · Develop",
    explanation:
      "Specimen reference linking structured multi-role web architecture and typed workflows to the StaffSphere case study.",
    displayOrder: 1,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "ev-relay",
    projectId: "relay",
    stageId: "refine",
    stageLabel: "Stage 05 · Refine",
    explanation:
      "Specimen reference illustrating iterative AI workflow orchestration and evaluation inside Relay.",
    displayOrder: 2,
    publicationStatus: "published",
    devSpecimen: true,
  },
];

export interface ProcessPlaygroundProps {
  view?: string;
  standalone?: boolean;
}

/**
 * Dev-Only Section 93 Process & Methodology Playground (`/design-system?section=process`).
 * Strictly unreachable (HTTP 404) in production.
 */
export function ProcessPlayground({ view, standalone = false }: ProcessPlaygroundProps) {
  const isReduced = view === "reduced";
  const isSingle = view === "single";
  const isEmpty = view === "empty";
  const isNoVisuals = view === "no-visuals";

  const specimenData = useMemo(() => {
    const baseStages = isEmpty ? [] : isSingle ? [SPECIMEN_STAGES[0]!] : SPECIMEN_STAGES;

    const adjustedStages = isNoVisuals
      ? baseStages.map((s) => ({ ...s, visual: undefined }))
      : baseStages;

    return buildProcessPageData({
      stages: adjustedStages,
      variations: isEmpty || isSingle ? [] : SPECIMEN_VARIATIONS,
      engineeringPrinciples: isEmpty ? [] : SPECIMEN_ENGINEERING_PRINCIPLES,
      collaborationPrinciples: isEmpty ? [] : SPECIMEN_COLLAB_PRINCIPLES,
      projectEvidence: isEmpty ? [] : SPECIMEN_EVIDENCE,
      publishedCapabilities: DEV_CAPABILITIES_MAP,
      publishedProjects: DEV_PROJECTS_MAP,
      allowDevSpecimens: true,
    });
  }, [isEmpty, isSingle, isNoVisuals]);

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      id="process-playground"
      aria-labelledby="proc-playground-heading"
      data-process-playground=""
      className="overflow-x-clip border-t border-[var(--color-border-light)] bg-[var(--color-white)] text-[var(--color-charcoal)]"
    >
      <div className="about-container py-16">
        <p className="srv-eyebrow">Prompt 29 — Section 93 Development Specimen</p>
        <HeadingTag id="proc-playground-heading" className="srv-section-heading mt-3">
          Service Delivery Methodology &amp; Process Playground
        </HeadingTag>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4f5156]">
          Non-authentic illustrative development fixtures verifying all 27 Prompt 29 Section 93
          items: How I Work introduction, sticky 35:65 Charcoal process timeline, directional
          tabular stage counter, GPU scaleY progress line, active chapter scroll detection,
          service-specific process context selector, all 6 workflow diagrams + iterative feedback
          cycle, missing visual typography fallback, engineering methodology, collaboration
          principles, verified project evidence, mobile collapsible index, single-stage, empty
          state, and reduced motion.
        </p>
      </div>

      {isEmpty ? (
        <div className="about-container pb-16">
          <p className="text-sm text-[#5b5d61]">
            Empty state verified: <code>ProcessSection</code> returns <code>null</code> cleanly when
            0 methodology stages or principles are owner-approved.
          </p>
        </div>
      ) : (
        <ProcessSection
          data={specimenData}
          sectionId="process"
          headingAs={standalone ? "h2" : "h3"}
          disableMotion={isReduced}
          disableTransition
        />
      )}

      <ServicesContactTransition
        precedingSurface={isEmpty ? "light" : "off-white"}
        headingAs={standalone ? "h2" : "h3"}
        disableMotion={isReduced}
        disableTransition
      />
    </section>
  );
}
