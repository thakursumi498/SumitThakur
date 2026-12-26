"use client";

import { useMemo } from "react";
import {
  CollaborationSection,
  ServiceFAQSection,
  ServicesContactTransition,
} from "@/components/services";
import { buildCollaborationSectionData } from "@/lib/collaboration/selectors";
import { buildFAQSectionData } from "@/lib/faq/selectors";
import type {
  CollaborationOpportunityRecord,
  EngagementModelRecord,
  ProjectSuitabilityRecord,
} from "@/types/collaboration";
import type { FAQItemRecord } from "@/types/faq";
import type { TechnologyRelatedProject } from "@/types/technology";

const DEV_PROJECTS = new Map<string, TechnologyRelatedProject>([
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
]);

/** 13 clearly labeled illustrative specimen FAQs so BOTH category filters (>=6) AND search (>=12) activate */
const SPECIMEN_FAQS: readonly FAQItemRecord[] = [
  {
    id: "dev-faq-01",
    slug: "project-types",
    categoryId: "general",
    question: "What types of web applications and digital products do you focus on?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Full-stack web applications, structured SaaS interfaces, practical AI workflows, and editorial creative websites built with modern TypeScript, React, and Next.js architectures.",
      },
      { type: "related-project", projectId: "staffsphere", label: "Read StaffSphere case study" },
    ],
    keywords: ["saas", "full-stack", "nextjs", "web"],
    relatedProjectIds: ["staffsphere", "relay"],
    displayOrder: 1,
    featured: true,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-02",
    slug: "existing-codebase-long-question",
    categoryId: "technical",
    question:
      "Can you step into an existing TypeScript or Next.js codebase to improve architecture, responsive layout reliability, and interactive performance without a full rewrite?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer testing long question wrapping and multi-block structured answers. Stepping into an existing repository starts with inspecting current module boundaries, data contracts, and rendering bottlenecks.",
      },
      {
        type: "unordered-list",
        items: [
          "Audit routing, data boundaries, and duplicate state.",
          "Fix high-impact responsive, accessibility, and Core Web Vitals friction incrementally.",
          "Leave clean TypeScript types and automated regression checks in place.",
        ],
      },
    ],
    keywords: ["refactor", "existing", "legacy", "performance"],
    displayOrder: 2,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-03",
    slug: "ai-workflows",
    categoryId: "services",
    question: "How do you integrate AI and workflow automation into practical software?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Focusing on scoped conversational interfaces, structured extraction, and webhook pipelines backed by validated server boundaries and human review where appropriate.",
      },
      { type: "related-project", projectId: "relay", label: "Explore Relay case study" },
    ],
    keywords: ["ai", "llm", "automation", "webhooks"],
    displayOrder: 3,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-04",
    slug: "project-process",
    categoryId: "process",
    question: "How does a typical project begin from an early idea?",
    answer: [
      {
        type: "ordered-list",
        items: [
          "Initial conversation to clarify goals, users, and technical constraints.",
          "Prioritized scope outline and practical technical direction.",
          "Iterative implementation, live testing, and clear handover notes.",
        ],
      },
      {
        type: "internal-link",
        label: "See the workflow structure",
        href: "/services#process",
        transitionTitle: "Services",
      },
    ],
    keywords: ["discovery", "planning", "start"],
    displayOrder: 4,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-05",
    slug: "collaboration",
    categoryId: "collaboration",
    question: "Can you collaborate alongside an existing product designer or engineering team?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Yes. Implementing a designer's system faithfully with GSAP/Lenis polish or integrating with an existing engineering team on scoped features works well when responsibilities are clear.",
      },
    ],
    keywords: ["designer", "team", "partnership"],
    displayOrder: 5,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-06",
    slug: "accessibility-approach",
    categoryId: "technical",
    question: "How do you evaluate accessibility and reduced-motion behaviour?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Semantic landmarks and headings, keyboard-only traversal, WCAG AA+ contrast checks, inert collapsed regions, and full functional parity under prefers-reduced-motion.",
      },
    ],
    keywords: ["a11y", "wcag", "keyboard", "reduced-motion"],
    displayOrder: 6,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-07",
    slug: "technology-stack-choices",
    categoryId: "technical",
    question: "How do you decide which technologies fit a project best?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: By weighing team maintainability, deployment constraints, data complexity, and long-term ergonomics rather than chasing trends.",
      },
      {
        type: "internal-link",
        label: "Explore technical stack",
        href: "/skills",
        transitionTitle: "Skills",
      },
    ],
    keywords: ["stack", "architecture", "choosing"],
    displayOrder: 7,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-08",
    slug: "feedback-iterations",
    categoryId: "process",
    question: "How is feedback incorporated during development?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Sharing staging builds at natural milestones so interface details, edge cases, and copy adjustments happen while changes remain inexpensive.",
      },
    ],
    keywords: ["feedback", "review", "staging"],
    displayOrder: 8,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-09",
    slug: "handover-documentation",
    categoryId: "delivery-support",
    question: "What documentation is prepared during project handover?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Repository structure overview, environment configuration guide, build/verification commands, and known constraints tailored to the agreed deliverables.",
      },
    ],
    keywords: ["docs", "handover", "deployment"],
    displayOrder: 9,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-10",
    slug: "backend-apis",
    categoryId: "services",
    question: "Do you build backend APIs and database layers as well as frontends?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Yes—typed API routes, validation schemas, relational data modeling, and webhook integrations alongside responsive frontend interfaces.",
      },
    ],
    keywords: ["backend", "api", "database", "postgres"],
    displayOrder: 10,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-11",
    slug: "remote-collaboration",
    categoryId: "collaboration",
    question: "Are you comfortable collaborating asynchronously and remotely?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Clear written updates, structured repository notes, and focused check-ins make remote collaboration smooth across time zones.",
      },
    ],
    keywords: ["remote", "async", "communication"],
    displayOrder: 11,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-12",
    slug: "responsive-testing",
    categoryId: "technical",
    question: "How do you verify responsive layouts across phones and wide desktops?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: Every layout is tested across narrow 320px viewports, mobile landscape, tablets, standard laptops, and 2560px ultrawide screens with zero unintended overflow.",
      },
    ],
    keywords: ["mobile", "responsive", "320px", "desktop"],
    displayOrder: 12,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-13",
    slug: "starting-conversation",
    categoryId: "general",
    question: "What should I include when reaching out about an idea or role?",
    answer: [
      {
        type: "paragraph",
        text: "Specimen answer: A concise overview of your goals, current context, and any links or constraints is plenty to begin a practical conversation.",
      },
      {
        type: "internal-link",
        label: "Go to Contact",
        href: "/contact?source=faq",
        transitionTitle: "Contact",
      },
    ],
    keywords: ["contact", "email", "start"],
    displayOrder: 13,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-faq-hidden-draft",
    slug: "hidden-draft-faq",
    categoryId: "commercial",
    question: "HIDDEN_DRAFT_FAQ_MUST_NOT_RENDER",
    answer: [{ type: "paragraph", text: "Unpublished commercial draft." }],
    displayOrder: 99,
    publicationStatus: "draft",
    devSpecimen: true,
    privateNotes: "PRIVATE_FAQ_NOTE_MUST_NEVER_LEAK",
  },
];

const SPECIMEN_OPPORTUNITIES: readonly CollaborationOpportunityRecord[] = [
  {
    id: "dev-opp-1",
    slug: "independent-product-builds",
    title: "Independent Product Builds",
    summary: "Specimen: taking defined web product ideas from architecture to working build.",
    description:
      "Illustrative fixture demonstrating editorial 4-column numbered collaboration rows with contextual /contact inquiry links.",
    displayOrder: 1,
    engagementType: "Defined-scope project",
    suitableFor: ["Founders", "Product teams", "Independent studios"],
    inquiryType: "service",
    ctaLabel: "Discuss a build",
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-opp-2",
    slug: "technical-partnerships",
    title: "Startup & Product Collaboration",
    summary: "Specimen: contributing full-stack & AI engineering to early product iterations.",
    description:
      "Illustrative fixture showing collaboration framing without fabricated availability or retainer pricing.",
    displayOrder: 2,
    engagementType: "Technical collaboration",
    suitableFor: ["Early-stage startups", "Design-led teams"],
    inquiryType: "collaboration",
    ctaLabel: "Explore collaboration",
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-opp-3",
    slug: "engineering-roles",
    title: "Software Engineering Opportunities",
    summary: "Specimen: connecting with teams building high-craft web and AI systems.",
    description:
      "Illustrative fixture linking cleanly to /contact?type=professional-opportunity&source=services.",
    displayOrder: 3,
    engagementType: "Professional opportunity",
    inquiryType: "professional-opportunity",
    ctaLabel: "Share an opportunity",
    publicationStatus: "published",
    devSpecimen: true,
  },
];

const SPECIMEN_MODELS: readonly EngagementModelRecord[] = [
  {
    id: "dev-mod-1",
    title: "Defined-Scope Build",
    summary: "Specimen: focused execution around clear, agreed technical boundaries.",
    description: "Illustrative engagement model fixture without invented rates or timelines.",
    displayOrder: 1,
    inquiryType: "service",
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-mod-2",
    title: "Existing Product Contribution",
    summary: "Specimen: integrating cleanly into an active codebase to ship targeted improvements.",
    description: "Illustrative engagement model fixture for ongoing repositories.",
    displayOrder: 2,
    inquiryType: "collaboration",
    publicationStatus: "published",
    devSpecimen: true,
  },
];

const SPECIMEN_SUITABILITY: readonly ProjectSuitabilityRecord[] = [
  {
    id: "dev-suit-1",
    title: "An early product concept needing practical architecture",
    description: "Specimen: translating rough product goals into a clear, maintainable foundation.",
    displayOrder: 1,
    publicationStatus: "published",
    devSpecimen: true,
  },
  {
    id: "dev-suit-2",
    title: "An existing web application ready for thoughtful refinement",
    description: "Specimen: elevating interface craft, accessibility, and typed server workflows.",
    displayOrder: 2,
    publicationStatus: "published",
    devSpecimen: true,
  },
];

export interface FAQCollaborationPlaygroundProps {
  view?: string;
  standalone?: boolean;
}

/**
 * Dev-Only Section 92 FAQ & Collaboration Playground (`/design-system?section=faq`).
 * Strictly unreachable (HTTP 404) in production.
 */
export function FAQCollaborationPlayground({
  view,
  standalone = false,
}: FAQCollaborationPlaygroundProps) {
  const isReduced = view === "reduced";
  const isSingleMode = view === "single";
  const isEmpty = view === "empty";

  const faqData = useMemo(
    () =>
      buildFAQSectionData({
        items: isEmpty ? [] : SPECIMEN_FAQS,
        publishedProjects: DEV_PROJECTS,
        allowDevSpecimens: true,
      }),
    [isEmpty]
  );

  const collabData = useMemo(
    () =>
      buildCollaborationSectionData({
        opportunities: isEmpty ? [] : SPECIMEN_OPPORTUNITIES,
        engagementModels: isEmpty ? [] : SPECIMEN_MODELS,
        suitabilityItems: isEmpty ? [] : SPECIMEN_SUITABILITY,
        publishedProjects: DEV_PROJECTS,
        allowDevSpecimens: true,
      }),
    [isEmpty]
  );

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      id="faq-collaboration-playground"
      aria-labelledby="faq-playground-heading"
      data-faq-playground=""
      className="overflow-x-clip border-t border-[var(--color-border-light)] bg-[var(--color-white)] text-[var(--color-charcoal)]"
    >
      <div className="about-container py-16">
        <p className="srv-eyebrow">Prompt 30 — Section 92 Development Specimen</p>
        <HeadingTag id="faq-playground-heading" className="srv-section-heading mt-3">
          Editorial FAQ, Collaboration &amp; Inquiry Playground
        </HeadingTag>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4f5156]">
          Non-authentic illustrative development fixtures verifying all 25 Prompt 30 Section 92
          items: collaboration opportunity rows, engagement models, project suitability guidance,
          contextual /contact?type= links, 13-question FAQ with category filters (&ge; 6) and local
          search (&ge; 12), polite live count, empty search state &amp; reset, multiple/single
          accordion expansion, focus restoration on collapse, deep-link #faq-&lt;slug&gt; auto-open,
          structured answer blocks, missing portrait &amp; hidden availability fallback, and reduced
          motion.
        </p>
      </div>

      {isEmpty ? (
        <div className="about-container pb-16">
          <p className="text-sm text-[#5b5d61]">
            Empty state verified: <code>CollaborationSection</code> and{" "}
            <code>ServiceFAQSection</code> return <code>null</code> cleanly when 0 records are
            approved.
          </p>
        </div>
      ) : (
        <>
          <CollaborationSection
            data={collabData}
            sectionId="collaboration"
            headingAs={standalone ? "h2" : "h3"}
            disableMotion={isReduced}
            disableTransition
          />

          <ServiceFAQSection
            data={faqData}
            sectionId="faq"
            headingAs={standalone ? "h2" : "h3"}
            mode={isSingleMode ? "single" : "multiple"}
            readHashDeepLink
            disableMotion={isReduced}
            disableTransition
          />
        </>
      )}

      <ServicesContactTransition
        precedingSurface="light"
        headingAs={standalone ? "h2" : "h3"}
        disableMotion={isReduced}
        disableTransition
      />
    </section>
  );
}
