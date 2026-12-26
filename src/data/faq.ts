import "server-only";

import type { FAQItemRecord } from "@/types/faq";

/**
 * Canonical Server-Only FAQ Content Registry (Prompt 30 Sections 6–17, 74–76).
 *
 * STRICT ZERO-FABRICATION & PUBLICATION GATING POLICY:
 * - Only FAQ items with `publicationStatus: "published"` render publicly on `/services#faq`.
 * - Candidate questions below remain strictly `"pending-approval"` until Sumit Thakur
 *   reviews and explicitly confirms each answer, service scope, collaboration preference,
 *   and commercial policy via `docs/PHASE_06_CONTENT_APPROVAL_QUESTIONNAIRE.md`.
 * - No hourly rates, budgets, refund policies, SLA guarantees, or unverified availability
 *   are fabricated anywhere in candidate or public entries.
 * - `privateNotes` never cross into client bundles.
 */
export const faqRegistry: readonly FAQItemRecord[] = [
  {
    id: "faq-project-types",
    slug: "project-types",
    categoryId: "general",
    question: "What kind of software and web projects do you build?",
    shortAnswer: "Full-stack web applications, SaaS foundations, AI workflows, and creative sites.",
    answer: [
      {
        type: "paragraph",
        text: "I focus on full-stack web applications, structured digital product foundations, practical AI & automation workflows, and editorial creative websites built with modern TypeScript and Next.js architectures.",
      },
      {
        type: "internal-link",
        label: "Explore selected work",
        href: "/work",
        transitionTitle: "Work",
      },
    ],
    displayOrder: 1,
    featured: true,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate general FAQ awaiting owner confirmation.",
  },
  {
    id: "faq-existing-codebase",
    slug: "existing-codebase",
    categoryId: "technical",
    question: "Can you work with an existing codebase or application?",
    answer: [
      {
        type: "paragraph",
        text: "Yes, depending on the technology stack and scope. Reviewing the current architecture, data boundaries, and immediate bottlenecks first helps determine whether incremental improvements or a targeted refactor is more practical.",
      },
    ],
    displayOrder: 2,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate technical FAQ awaiting owner confirmation.",
  },
  {
    id: "faq-ai-integration",
    slug: "ai-integration",
    categoryId: "services",
    question: "Can you integrate practical AI workflows into an existing product?",
    answer: [
      {
        type: "paragraph",
        text: "Where AI solves a clear operational problem—such as conversational workflows, structured data extraction, or webhook automation—integrations can be designed around validated server boundaries and explicit guardrails.",
      },
    ],
    displayOrder: 3,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate service FAQ awaiting owner confirmation of AI service offering.",
  },
  {
    id: "faq-project-process",
    slug: "project-process",
    categoryId: "process",
    question: "How does a typical project usually begin?",
    answer: [
      {
        type: "paragraph",
        text: "Projects start with an initial conversation to understand the problem, intended users, constraints, and what is already in place. From there, we align on core scope and technical direction before writing production code.",
      },
      { type: "related-process-stage", stageId: "discover", label: "See Stage 01 · Discover" },
    ],
    displayOrder: 4,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate process FAQ awaiting Prompt 29 methodology approval.",
  },
  {
    id: "faq-collaboration-teams",
    slug: "collaboration",
    categoryId: "collaboration",
    question: "Can you collaborate with designers or an existing engineering team?",
    answer: [
      {
        type: "paragraph",
        text: "Yes. Implementing an existing designer's interface system faithfully or partnering with an engineering team on specific frontend, full-stack, or automation workstreams is a natural fit when roles and expectations are clear.",
      },
    ],
    displayOrder: 5,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate collaboration FAQ awaiting owner confirmation.",
  },
  {
    id: "faq-accessibility-performance",
    slug: "accessibility-performance",
    categoryId: "technical",
    question: "How do you approach accessibility and frontend performance?",
    answer: [
      {
        type: "paragraph",
        text: "Accessibility and performance are treated as baseline engineering craft: semantic HTML, keyboard focus visibility, contrast checks, reduced-motion parity, responsive layouts from 320px upward, and measured Core Web Vitals checks during refinement.",
      },
    ],
    displayOrder: 6,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate technical FAQ awaiting owner confirmation.",
  },
  {
    id: "faq-handover",
    slug: "project-handover",
    categoryId: "delivery-support",
    question: "What typically happens before delivery and handover?",
    answer: [
      {
        type: "paragraph",
        text: "Before handover, builds are reviewed across core user flows and responsive viewports, accompanied by clear repository documentation, environment configuration notes, and known constraints tailored to the agreed scope.",
      },
    ],
    displayOrder: 7,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate delivery FAQ awaiting owner confirmation.",
  },
  {
    id: "faq-get-in-touch",
    slug: "get-in-touch",
    categoryId: "general",
    question: "What information is helpful to share before reaching out?",
    answer: [
      {
        type: "paragraph",
        text: "A brief summary of what you are trying to build or solve, any existing links or technical context, and your rough goals is more than enough to start a grounded conversation.",
      },
      {
        type: "internal-link",
        label: "Start a conversation",
        href: "/contact",
        transitionTitle: "Contact",
      },
    ],
    displayOrder: 8,
    publicationStatus: "pending-approval",
    privateNotes: "Candidate general contact FAQ awaiting owner confirmation.",
  },
];
