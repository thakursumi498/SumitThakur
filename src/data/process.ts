import "server-only";

import type {
  CollaborationPrincipleRecord,
  EngineeringPrincipleRecord,
  ProcessProjectEvidenceRecord,
  ProcessStageRecord,
  ServiceProcessVariationRecord,
} from "@/types/process";

/**
 * Canonical Server-Only Service Delivery Methodology Registry (Prompt 29 Sections 6–11, 90–92).
 *
 * STRICT ZERO-FABRICATION & PUBLICATION GATING POLICY:
 * - Only records with `publicationStatus: "published"` render publicly on `/services#process`.
 * - All 6 candidate stages, engineering principles, collaboration principles, and variations
 *   below remain strictly `"pending-approval"` until Sumit Thakur confirms which workflow
 *   stages, deliverables, practices, and project evidence reflect his real process.
 * - `privateNotes` never cross into client bundles.
 * - Full interactive UI/visual/motion verification lives exclusively in dev-only
 *   `/design-system?section=process` (HTTP 404 in production).
 */
export const processStagesRegistry: readonly ProcessStageRecord[] = [
  {
    id: "discover",
    slug: "discover",
    eyebrow: "Stage 01",
    title: "Discover",
    shortTitle: "Discover",
    summary: "Understanding what matters before writing a single line of code.",
    objective:
      "Understand the problem, intended audience, goals, existing constraints, and technical context behind the idea.",
    description:
      "Clarifying the core problem space, reviewing any existing product surface, and surfacing constraints early so engineering effort solves the right problem.",
    displayOrder: 1,
    publicationStatus: "pending-approval",
    nextStageIds: ["define"],
    privateNotes:
      "Candidate stage 01 awaiting owner confirmation in docs/PROCESS_CONTENT_QUESTIONNAIRE.md.",
  },
  {
    id: "define",
    slug: "define",
    eyebrow: "Stage 02",
    title: "Define",
    shortTitle: "Define",
    summary: "Turning ideas into practical scope and technical direction.",
    objective: "Translate the understood problem into a practical implementation approach.",
    description:
      "Prioritizing core vs. supporting features, validating technical feasibility, choosing appropriate tools, and aligning on known assumptions.",
    displayOrder: 2,
    publicationStatus: "pending-approval",
    nextStageIds: ["design", "develop"],
    privateNotes:
      "Candidate stage 02 awaiting owner confirmation in docs/PROCESS_CONTENT_QUESTIONNAIRE.md.",
  },
  {
    id: "design",
    slug: "design",
    eyebrow: "Stage 03",
    title: "Design",
    shortTitle: "Design",
    summary: "Making the experience understandable, responsive, and intentional.",
    objective:
      "Translate requirements into understandable, usable, and visually coherent digital experiences.",
    description:
      "Mapping user flows, structural wireframes, responsive layouts, and accessible interactions — either independently or alongside an existing designer.",
    displayOrder: 3,
    publicationStatus: "pending-approval",
    nextStageIds: ["develop"],
    privateNotes:
      "Candidate stage 03 awaiting owner confirmation on independent design vs. designer handoff.",
  },
  {
    id: "develop",
    slug: "develop",
    eyebrow: "Stage 04",
    title: "Develop",
    shortTitle: "Develop",
    summary: "Where structured architecture and clean code turn ideas into software.",
    objective:
      "Implement the digital product through maintainable software engineering and appropriate technical decisions.",
    description:
      "Building responsive interfaces, typed application logic, APIs, data layers, and relevant AI or automation integrations tailored to project needs.",
    displayOrder: 4,
    publicationStatus: "pending-approval",
    nextStageIds: ["refine"],
    privateNotes:
      "Candidate stage 04 awaiting owner confirmation of approved engineering layers and stack links.",
  },
  {
    id: "refine",
    slug: "refine",
    eyebrow: "Stage 05",
    title: "Refine",
    shortTitle: "Refine",
    summary: "Evaluating behaviour, accessibility, and performance before release.",
    objective:
      "Evaluate the implementation, identify issues, and improve the experience before delivery.",
    description:
      "Checking functional flows, responsive breakpoints, keyboard accessibility, performance behaviour, and iterating through real feedback.",
    displayOrder: 5,
    publicationStatus: "pending-approval",
    nextStageIds: ["deliver", "design", "develop"],
    privateNotes:
      "Candidate stage 05 awaiting owner confirmation of real testing & review workflow.",
  },
  {
    id: "deliver",
    slug: "deliver",
    eyebrow: "Stage 06",
    title: "Deliver",
    shortTitle: "Deliver",
    summary: "Preparing the agreed build, documentation, and handover cleanly.",
    objective:
      "Prepare the agreed digital product for handover, release, or continued development.",
    description:
      "Final review, build and configuration notes, technical documentation, and clear handover discussion around known limitations and next steps.",
    displayOrder: 6,
    publicationStatus: "pending-approval",
    nextStageIds: ["discover"],
    privateNotes:
      "Candidate stage 06 awaiting owner confirmation of deployment assistance & handover scope.",
  },
];

export const serviceProcessVariationsRegistry: readonly ServiceProcessVariationRecord[] = [];

export const engineeringPrinciplesRegistry: readonly EngineeringPrincipleRecord[] = [
  {
    id: "maintainable-architecture",
    title: "Maintainable architecture",
    description:
      "Structuring modules, routes, and boundaries so future iterations stay predictable rather than fragile.",
    displayOrder: 1,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation in docs/PROCESS_CONTENT_QUESTIONNAIRE.md.",
  },
  {
    id: "type-safe-boundaries",
    title: "Type-safe data boundaries",
    description:
      "Validating inputs and enforcing explicit TypeScript contracts between UI, server handlers, and storage.",
    displayOrder: 2,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
  {
    id: "accessible-responsive-craft",
    title: "Responsive & accessible craft",
    description:
      "Building semantic markup, keyboard-navigable interactions, and layouts tested across narrow mobile and desktop viewports.",
    displayOrder: 3,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
];

export const collaborationPrinciplesRegistry: readonly CollaborationPrincipleRecord[] = [
  {
    id: "understand-before-building",
    title: "Understand before building",
    description:
      "Clarifying goals, users, and constraints upfront prevents costly rework later in development.",
    displayOrder: 1,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation in docs/PROCESS_CONTENT_QUESTIONNAIRE.md.",
  },
  {
    id: "clear-communication",
    title: "Keep communication clear",
    description:
      "Sharing direct progress updates, tradeoffs, and open questions early keeps decisions grounded.",
    displayOrder: 2,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
  {
    id: "intentional-technical-decisions",
    title: "Make technical decisions intentionally",
    description:
      "Selecting tools and architecture for fit and longevity rather than chasing short-lived hype.",
    displayOrder: 3,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
  {
    id: "refine-through-feedback",
    title: "Refine through real feedback",
    description:
      "Testing interfaces and workflows iteratively turns reasonable first versions into dependable products.",
    displayOrder: 4,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
];

export const processProjectEvidenceRegistry: readonly ProcessProjectEvidenceRecord[] = [];
