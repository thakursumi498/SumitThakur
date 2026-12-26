"use client";

import { useMemo } from "react";
import { HomeServicesPreview } from "@/components/home";
import { ServicesPage } from "@/components/services";
import { buildServicesPageData } from "@/lib/services/selectors";
import type { ServiceCapabilitySource, ServiceRecord } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function makeSpecimenSvg(label: string, subtitle: string, bg: string, accent: string): string {
  const safeLabel = escapeXml(label);
  const safeSubtitle = escapeXml(subtitle);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
    <rect width="1200" height="750" fill="${bg}"/>
    <rect x="64" y="64" width="1072" height="622" rx="12" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>
    <circle cx="110" cy="112" r="7" fill="${accent}"/>
    <rect x="140" y="106" width="180" height="12" rx="6" fill="rgba(255,255,255,0.18)"/>
    <text x="108" y="340" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="60" font-weight="500">${safeLabel}</text>
    <text x="108" y="405" fill="#B5B7BA" font-family="system-ui, sans-serif" font-size="26">${safeSubtitle}</text>
    <text x="108" y="620" fill="${accent}" font-family="system-ui, sans-serif" font-size="20" letter-spacing="3">ILLUSTRATIVE DEV SPECIMEN — NOT CLIENT WORK</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEV_CAPABILITIES = new Map<string, ServiceCapabilitySource>([
  [
    "cap-fullstack",
    {
      id: "cap-fullstack",
      title: "Full-Stack Web Engineering",
      description: "Typed interfaces, application routes, and relational data design.",
    },
  ],
  [
    "cap-ai",
    {
      id: "cap-ai",
      title: "AI & Workflow Automation",
      description: "Conversational models, API orchestration, and webhook automation.",
    },
  ],
  [
    "cap-creative",
    {
      id: "cap-creative",
      title: "Creative Frontend Engineering",
      description: "Editorial typography, GSAP/Lenis choreography, and accessible interactions.",
    },
  ],
  [
    "cap-backend",
    {
      id: "cap-backend",
      title: "Backend & API Systems",
      description: "REST endpoints, authentication workflows, and data persistence.",
    },
  ],
]);

const DEV_PROJECTS_LIST: readonly TechnologyRelatedProject[] = [
  {
    id: "staffsphere",
    slug: "staffsphere",
    title: "StaffSphere",
    category: "SaaS Platform",
    href: "/work/staffsphere",
    thumbnailSrc: null,
  },
  {
    id: "relay",
    slug: "relay",
    title: "Relay",
    category: "AI & Automation",
    href: "/work/relay",
    thumbnailSrc: null,
  },
  {
    id: "ai-voice-calling-agent",
    slug: "ai-voice-calling-agent",
    title: "AI Voice Calling Agent",
    category: "AI & Automation",
    href: "/work/ai-voice-calling-agent",
    thumbnailSrc: null,
  },
];

const DEV_PROJECTS_MAP = new Map(DEV_PROJECTS_LIST.map((p) => [p.id, p]));

const SPECIMEN_SERVICES: readonly ServiceRecord[] = [
  {
    id: "dev-full-stack",
    slug: "full-stack-development",
    title: "Full-Stack Development",
    shortTitle: "Full-Stack",
    summary:
      "Specimen: building cohesive web applications across frontend interfaces, typed backend APIs, and relational data models.",
    description:
      "Illustrative development fixture demonstrating an expanded full-stack service discipline spanning responsive React/Next.js architecture, server routes, database modeling, and automated testing.",
    approachSummary:
      "Start with clean domain boundaries, strict TypeScript contracts, and verifiable milestones before adding visual polish.",
    category: "frontend",
    categoryLabel: "Web Engineering",
    displayOrder: 1,
    featured: true,
    publicationStatus: "published",
    devSpecimen: true,
    deliverables: [
      {
        id: "fs-1",
        title: "Responsive Web Applications",
        description:
          "Accessible Next.js & TypeScript interfaces across mobile, tablet, and desktop.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "fs-2",
        title: "Typed API & Server Routes",
        description: "Validated endpoints, authentication boundaries, and clean error contracts.",
        displayOrder: 2,
        tier: "typical",
      },
      {
        id: "fs-3",
        title: "Relational Database Schema",
        description: "Structured PostgreSQL tables, indexing strategy, and migration discipline.",
        displayOrder: 3,
        tier: "project-dependent",
      },
      {
        id: "fs-4",
        title: "Administrative Workflows",
        description: "Role-aware operational views and internal management tools.",
        displayOrder: 4,
        tier: "optional",
      },
    ],
    useCases: [
      {
        id: "uc-1",
        title: "Initial product build",
        description:
          "Taking a defined product specification into a clean, maintainable web application.",
      },
      {
        id: "uc-2",
        title: "Modernizing legacy interfaces",
        description: "Refactoring slow pages into structured App Router components.",
      },
    ],
    idealCollaborators: ["Startup founders", "Product teams", "Independent creators"],
    relatedCapabilityIds: ["cap-fullstack", "cap-backend"],
    relatedTechnologyIds: ["typescript", "nextjs", "react", "nodejs", "postgresql"],
    relatedProjectIds: ["staffsphere", "relay"],
    media: {
      id: "fs-media",
      type: "device-mockup",
      src: makeSpecimenSvg(
        "Full-Stack Systems",
        "Illustrative Browser Mockup Specimen",
        "#1C1D20",
        "#455CE9"
      ),
      alt: "Illustrative full-stack web application browser mockup specimen",
      width: 1200,
      height: 750,
      caption: "Conceptual browser composition (development specimen — not a live client app).",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
    previewMedia: {
      id: "fs-preview",
      type: "device-mockup",
      src: makeSpecimenSvg("01 · Full-Stack", "Web Applications & APIs", "#1C1D20", "#455CE9"),
      alt: "Full-Stack service floating preview specimen",
      width: 1200,
      height: 750,
      background: "#1C1D20",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
    ctaLabel: "Discuss Full-Stack",
    contactSubject: "Full-Stack Development Inquiry",
  },
  {
    id: "dev-ai-automation",
    slug: "ai-intelligent-automation",
    title: "AI & Intelligent Automation",
    shortTitle: "AI & Automation",
    summary:
      "Specimen: integrating practical LLM workflows, conversational interfaces, and webhook pipelines into real operational tools.",
    description:
      "Illustrative development fixture demonstrating scoped AI integrations with clear human oversight, structured prompting, and dependable API orchestration.",
    category: "ai-ml",
    categoryLabel: "AI & Workflows",
    displayOrder: 2,
    featured: true,
    publicationStatus: "published",
    devSpecimen: true,
    deliverables: [
      {
        id: "ai-1",
        title: "Conversational Interfaces",
        description: "Structured chat or voice-assisted workflows backed by typed server handlers.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "ai-2",
        title: "Workflow Automation Pipelines",
        description: "Event-driven webhooks connecting external services and messaging APIs.",
        displayOrder: 2,
        tier: "typical",
      },
      {
        id: "ai-3",
        title: "Document Processing Tools",
        description: "Structured extraction and human-reviewed internal productivity utilities.",
        displayOrder: 3,
        tier: "optional",
      },
    ],
    idealCollaborators: ["Operations teams", "Founders", "Product builders"],
    relatedCapabilityIds: ["cap-ai"],
    relatedTechnologyIds: ["python", "fastapi", "openai-api", "n8n"],
    relatedProjectIds: ["ai-voice-calling-agent", "relay"],
    media: {
      id: "ai-diagram",
      type: "workflow-diagram",
      alt: "Illustrative AI workflow diagram showing input, processing, integration, and output stages",
      caption: "Conceptual pipeline illustrating how inputs flow through validated API steps.",
      isIllustrative: true,
      diagramNodes: [
        {
          label: "User or Webhook Input",
          detail: "Structured request payload validated at the boundary.",
        },
        {
          label: "Orchestration & Reasoning",
          detail: "Scoped prompt context and deterministic guardrails.",
        },
        {
          label: "Tool & API Integration",
          detail: "Connecting CRM, messaging, or internal database state.",
        },
        {
          label: "Verified Action Output",
          detail: "Auditable response returned to operator or user.",
        },
      ],
      publicationStatus: "published",
      devSpecimen: true,
    },
    previewMedia: {
      id: "ai-preview",
      type: "workflow-diagram",
      src: makeSpecimenSvg(
        "02 · AI & Automation",
        "Conversational & Workflow Pipelines",
        "#161925",
        "#455CE9"
      ),
      alt: "AI & Automation floating preview specimen",
      width: 1200,
      height: 750,
      background: "#161925",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
    ctaLabel: "Discuss AI & Automation",
    contactSubject: "AI & Automation Inquiry",
  },
  {
    id: "dev-creative-web",
    slug: "creative-web-development",
    title: "Creative Web Development & Editorial Interfaces",
    shortTitle: "Creative Web",
    summary:
      "Specimen: crafting distinctive editorial websites where strong typography, responsive engineering, and performance-conscious motion meet.",
    description:
      "Illustrative development fixture verifying long service title wrapping, GSAP/Lenis choreography, accessible reduced-motion parity, and typography-led visual fallback when imagery is omitted.",
    category: "creative",
    categoryLabel: "Creative Frontend",
    displayOrder: 3,
    featured: true,
    publicationStatus: "published",
    devSpecimen: true,
    deliverables: [
      {
        id: "cw-1",
        title: "Editorial Brand & Portfolio Sites",
        description:
          "Typography-led digital flagships tailored to independent creators and studios.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "cw-2",
        title: "Restrained GSAP Motion Systems",
        description:
          "Scroll choreography, magnetic CTAs, and curved transitions respecting reduced motion.",
        displayOrder: 2,
        tier: "typical",
      },
    ],
    relatedCapabilityIds: ["cap-creative"],
    relatedTechnologyIds: ["nextjs", "react", "tailwindcss", "gsap", "lenis"],
    media: {
      id: "cw-typo",
      type: "typography-led",
      alt: "Typography-led visual composition for Creative Web Development",
      caption: "Typography-led editorial fallback (zero missing-image 404s).",
      publicationStatus: "published",
      devSpecimen: true,
    },
    previewMedia: {
      id: "cw-preview",
      type: "typography-led",
      src: makeSpecimenSvg("03 · Creative Web", "Editorial Motion & Craft", "#22242A", "#455CE9"),
      alt: "Creative Web floating preview specimen",
      width: 1200,
      height: 750,
      background: "#22242A",
      isIllustrative: true,
      publicationStatus: "published",
      devSpecimen: true,
    },
    ctaLabel: "Discuss Creative Web",
    contactSubject: "Creative Web Development Inquiry",
  },
  {
    id: "dev-backend-api",
    slug: "backend-api-engineering",
    title: "Backend & API Engineering",
    shortTitle: "Backend & APIs",
    summary:
      "Specimen: developing structured application logic, database schemas, and third-party API integrations supporting reliable web products.",
    description:
      "Illustrative development fixture demonstrating an illustrative system architecture diagram for backend services, validation layers, and persistent storage.",
    category: "backend",
    categoryLabel: "Server Systems",
    displayOrder: 4,
    featured: false,
    publicationStatus: "published",
    devSpecimen: true,
    deliverables: [
      {
        id: "be-1",
        title: "REST API & Validation Design",
        description:
          "Predictable typed contracts with structured input validation and error responses.",
        displayOrder: 1,
        tier: "typical",
      },
      {
        id: "be-2",
        title: "Third-Party Integrations",
        description: "Reliable webhook ingestion and external service synchronization.",
        displayOrder: 2,
        tier: "project-dependent",
      },
    ],
    relatedCapabilityIds: ["cap-backend"],
    relatedTechnologyIds: ["nodejs", "typescript", "postgresql", "docker"],
    relatedProjectIds: ["staffsphere"],
    media: {
      id: "be-arch",
      type: "architecture-diagram",
      alt: "Illustrative backend architecture showing client, API layer, logic, and database",
      caption:
        "Conceptual architecture overview (illustrative — no private infrastructure details).",
      isIllustrative: true,
      diagramNodes: [
        { label: "Client Application", detail: "Web or mobile UI issuing typed HTTPS requests." },
        {
          label: "API & Auth Boundary",
          detail: "Schema validation, session checks, and rate guards.",
        },
        {
          label: "Domain Logic & Workers",
          detail: "Deterministic business workflows and integrations.",
        },
        {
          label: "Persistent Data Store",
          detail: "Structured relational database and indexed queries.",
        },
      ],
      publicationStatus: "published",
      devSpecimen: true,
    },
    ctaLabel: "Discuss Backend Systems",
    contactSubject: "Backend & API Engineering Inquiry",
  },
  {
    id: "dev-hidden-draft-service",
    slug: "hidden-draft-service",
    title: "HIDDEN_DRAFT_SERVICE_MUST_NOT_RENDER",
    shortTitle: "Hidden Draft",
    summary: "Unpublished service record that must never leak.",
    description: "Unpublished draft description.",
    category: "collaboration",
    categoryLabel: "Draft",
    displayOrder: 99,
    featured: false,
    publicationStatus: "draft",
    devSpecimen: true,
    privateNotes: "PRIVATE_SERVICE_NOTE_MUST_NEVER_LEAK",
  },
];

export interface ServicesPlaygroundProps {
  view?: string;
  standalone?: boolean;
}

/**
 * Dev-Only Section 96 Services Experience Playground.
 * Strictly unreachable in production (`/design-system` returns HTTP 404).
 */
export function ServicesPlayground({ view, standalone = false }: ServicesPlaygroundProps) {
  const isReduced = view === "reduced";
  const isSingle = view === "single";
  const isEmpty = view === "empty";
  const isNoMedia = view === "no-media";

  const specimenData = useMemo(() => {
    const base = isEmpty ? [] : isSingle ? [SPECIMEN_SERVICES[0]!] : SPECIMEN_SERVICES;

    const adjusted = isNoMedia
      ? base.map((s) => ({ ...s, media: undefined, previewMedia: undefined }))
      : base;

    return buildServicesPageData({
      services: adjusted,
      publishedCapabilities: DEV_CAPABILITIES,
      publishedProjects: DEV_PROJECTS_MAP,
      allPublishedProjects: DEV_PROJECTS_LIST,
      allowDevSpecimens: true,
    });
  }, [isEmpty, isSingle, isNoMedia]);

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      id="services-playground"
      aria-labelledby="srv-playground-heading"
      data-services-playground=""
      className="overflow-x-clip border-t border-[var(--color-border-light)] bg-[var(--color-white)] text-[var(--color-charcoal)]"
    >
      <div className="about-container py-16">
        <p className="srv-eyebrow">Prompt 28 — Section 96 Development Specimen</p>
        <HeadingTag id="srv-playground-heading" className="srv-section-heading mt-3">
          Editorial Services Experience Playground
        </HeadingTag>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4f5156]">
          Non-authentic development fixtures verifying all 27 Prompt 28 items: editorial Services
          hero, 30/70 introduction, numbered quick-jump index, W3C WAI-ARIA APG single-open
          accordion with GSAP height transitions &amp; inert collapsed panels, plus/minus expansion
          indicator, row hover displacement, floating service previews, tiered deliverables,
          technologies &amp; capabilities, device mockup + illustrative workflow/architecture
          diagrams + typography-led fallback, dark Featured Service Spotlight, related projects,
          contextual /contact?service= CTAs, Homepage Services Preview, reduced motion, single
          service, missing media, and unpublished fallback.
        </p>
      </div>

      <ServicesPage
        data={specimenData}
        headingAs="h2"
        defaultExpandedFirst={!isEmpty}
        readHashDeepLink={false}
        disableMotion={isReduced}
        disableTransition
      />

      {!isEmpty ? (
        <HomeServicesPreview
          services={specimenData.featuredServices}
          headingAs={standalone ? "h2" : "h3"}
          disableMotion={isReduced}
          disableTransition
        />
      ) : null}
    </section>
  );
}
