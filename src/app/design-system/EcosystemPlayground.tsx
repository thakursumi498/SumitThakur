"use client";

import { useMemo, useState } from "react";
import {
  TechnologyDetailsDrawer,
  TechnologyEcosystemSection,
  TechnologyIcon,
} from "@/components/skills";
import { TECHNOLOGIES, type TechnologyId } from "@/config/technologies";
import { getTechnologyGraph } from "@/lib/technologies/graphSelectors";
import { buildSkillsPageData } from "@/lib/technologies/selectors";
import type { EcosystemViewMode, TechnologyRelationshipRecord } from "@/types/ecosystem";
import type {
  EngineeringCapability,
  PublishedTechnology,
  TechnologyRecord,
  TechnologyRelatedCredential,
  TechnologyRelatedExperience,
  TechnologyRelatedProject,
} from "@/types/technology";

/**
 * STRICTLY NON-AUTHENTIC DEVELOPMENT FIXTURES FOR PROMPT 27 SECTION 90 PLAYGROUND.
 * Unreachable in production (`/design-system` returns HTTP 404).
 */
const ECO_DEV_PROJECTS = new Map<string, TechnologyRelatedProject>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "SaaS Platform",
      href: "/work/staffsphere",
      thumbnailSrc: null,
      usageSummary: "Specimen architecture mapping for multi-tenant SaaS operations.",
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
      usageSummary: "Specimen automation pipeline connecting messaging APIs and triggers.",
    },
  ],
  [
    "ai-voice-calling-agent",
    {
      id: "ai-voice-calling-agent",
      slug: "ai-voice-calling-agent",
      title: "AI Voice Calling Agent",
      category: "AI & Automation",
      href: "/work/ai-voice-calling-agent",
      thumbnailSrc: null,
      usageSummary: "Specimen conversational speech & LLM backend orchestration.",
    },
  ],
]);

const ECO_DEV_EXPERIENCES = new Map<string, TechnologyRelatedExperience>();
const ECO_DEV_CREDENTIALS = new Map<string, TechnologyRelatedCredential>();

function makeEcoTech(id: TechnologyId, overrides: Partial<TechnologyRecord>): TechnologyRecord {
  const vocab = TECHNOLOGIES[id];
  return {
    id: vocab.id,
    slug: vocab.slug,
    name: vocab.name,
    shortName: vocab.shortName,
    description: vocab.description,
    categoryIds: vocab.categoryIds,
    primaryCategoryId: vocab.primaryCategoryId,
    icon: vocab.icon,
    brandColor: vocab.brandColor,
    officialUrl: vocab.officialUrl,
    documentationUrl: vocab.documentationUrl,
    aliases: vocab.aliases,
    relatedTechnologyIds: vocab.relatedTechnologyIds,
    usageStatus: "regular",
    featured: false,
    displayOrder: 50,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
    ...overrides,
  };
}

const STANDARD_TECHS: readonly TechnologyRecord[] = [
  makeEcoTech("typescript", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 1,
    experienceContext: "Specimen context: strict end-to-end static types across UI and APIs.",
    relatedProjectIds: ["staffsphere", "relay"],
  }),
  makeEcoTech("nextjs", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 2,
    experienceContext: "Specimen context: App Router server rendering, routing, and layouts.",
    relatedProjectIds: ["staffsphere"],
  }),
  makeEcoTech("react", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 3,
    relatedProjectIds: ["staffsphere"],
  }),
  makeEcoTech("tailwindcss", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 4,
    relatedProjectIds: ["staffsphere"],
  }),
  makeEcoTech("nodejs", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 5,
    relatedProjectIds: ["staffsphere", "relay"],
  }),
  makeEcoTech("postgresql", {
    usageStatus: "regular",
    featured: true,
    displayOrder: 6,
    relatedProjectIds: ["staffsphere"],
  }),
  makeEcoTech("python", {
    usageStatus: "regular",
    featured: true,
    displayOrder: 7,
    relatedProjectIds: ["ai-voice-calling-agent"],
  }),
  makeEcoTech("gsap", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 8,
  }),
  makeEcoTech("lenis", {
    usageStatus: "regular",
    featured: false,
    displayOrder: 9,
  }),
  makeEcoTech("fastapi", {
    usageStatus: "project-based",
    featured: false,
    displayOrder: 10,
    relatedProjectIds: ["ai-voice-calling-agent"],
  }),
  makeEcoTech("openai-api", {
    usageStatus: "project-based",
    featured: false,
    displayOrder: 11,
    relatedProjectIds: ["ai-voice-calling-agent", "relay"],
  }),
  makeEcoTech("n8n", {
    usageStatus: "project-based",
    featured: false,
    displayOrder: 12,
    relatedProjectIds: ["relay"],
  }),
  makeEcoTech("docker", {
    usageStatus: "familiar",
    featured: false,
    displayOrder: 13,
  }),
  makeEcoTech("vercel", {
    usageStatus: "regular",
    featured: false,
    displayOrder: 14,
  }),
  makeEcoTech("redis", {
    usageStatus: "exploring",
    featured: false,
    displayOrder: 15,
  }),
  makeEcoTech("figma", {
    usageStatus: "regular",
    featured: false,
    displayOrder: 16,
  }),
];

const EXTRA_DENSE_TECHS: readonly TechnologyRecord[] = [
  makeEcoTech("javascript", { usageStatus: "primary", displayOrder: 17 }),
  makeEcoTech("express", { usageStatus: "regular", displayOrder: 18 }),
  makeEcoTech("mongodb", { usageStatus: "familiar", displayOrder: 19 }),
  makeEcoTech("github", { usageStatus: "regular", displayOrder: 20 }),
];

const SPECIMEN_CAPABILITIES: readonly EngineeringCapability[] = [
  {
    id: "eco-cap-fullstack",
    slug: "full-stack-engineering",
    title: "Full-Stack Web Engineering",
    description:
      "Specimen capability: typed frontends, resilient server APIs, and relational schemas.",
    category: "frontend",
    technologyIds: ["typescript", "nextjs", "react", "nodejs", "postgresql"],
    relatedProjectIds: ["staffsphere"],
    displayOrder: 1,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "eco-cap-ai",
    slug: "ai-workflow-automation",
    title: "AI & Workflow Automation",
    description:
      "Specimen capability: LLM voice/messaging pipelines, Python APIs, and webhook orchestration.",
    category: "ai-ml",
    technologyIds: ["python", "fastapi", "openai-api", "n8n"],
    relatedProjectIds: ["ai-voice-calling-agent", "relay"],
    displayOrder: 2,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "eco-cap-creative",
    slug: "creative-frontend-engineering",
    title: "Creative Frontend Engineering",
    description:
      "Specimen capability: editorial typography, GSAP motion choreography, and Lenis scrolling.",
    category: "creative",
    technologyIds: ["react", "tailwindcss", "gsap", "lenis", "figma"],
    displayOrder: 3,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
];

const SPECIMEN_RELATIONSHIPS: readonly TechnologyRelationshipRecord[] = [
  {
    id: "rel-nextjs-react",
    sourceId: "nextjs",
    targetId: "react",
    relationshipType: "framework-of",
    direction: "directed",
    scope: "general-technical",
    publicDescription:
      "Next.js is a full-stack React framework adding App Router and server rendering.",
    relatedProjectIds: ["staffsphere"],
    relatedCapabilityIds: ["eco-cap-fullstack"],
    displayPriority: 1,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-ts-nextjs",
    sourceId: "typescript",
    targetId: "nextjs",
    relationshipType: "used-together",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription:
      "Specimen pairing: strict TypeScript boundaries across Next.js routes and payloads.",
    relatedProjectIds: ["staffsphere"],
    relatedCapabilityIds: ["eco-cap-fullstack"],
    displayPriority: 2,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-ts-react",
    sourceId: "typescript",
    targetId: "react",
    relationshipType: "used-together",
    direction: "undirected",
    scope: "general-technical",
    publicDescription: "TypeScript types React component contracts, hooks, and UI props.",
    relatedProjectIds: ["staffsphere"],
    displayPriority: 3,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-tailwind-react",
    sourceId: "tailwindcss",
    targetId: "react",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "general-technical",
    publicDescription: "Tailwind CSS pairs utility tokens cleanly with modular React components.",
    relatedCapabilityIds: ["eco-cap-creative"],
    displayPriority: 4,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-ts-node",
    sourceId: "typescript",
    targetId: "nodejs",
    relationshipType: "runtime-for",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription:
      "Specimen pairing: shared TypeScript schemas validated in Node.js server handlers.",
    relatedProjectIds: ["staffsphere", "relay"],
    relatedCapabilityIds: ["eco-cap-fullstack"],
    displayPriority: 5,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-node-postgres",
    sourceId: "nodejs",
    targetId: "postgresql",
    relationshipType: "used-in-project",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription: "Specimen backend persistence connecting Node.js services to PostgreSQL.",
    relatedProjectIds: ["staffsphere"],
    relatedCapabilityIds: ["eco-cap-fullstack"],
    displayPriority: 6,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-gsap-lenis",
    sourceId: "gsap",
    targetId: "lenis",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "general-technical",
    publicDescription:
      "GSAP ScrollTrigger and Lenis synchronize on one shared ticker for smooth motion.",
    relatedCapabilityIds: ["eco-cap-creative"],
    displayPriority: 7,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-gsap-react",
    sourceId: "gsap",
    targetId: "react",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "general-technical",
    publicDescription: "Scoped GSAP timelines integrate with React lifecycles via useGSAP cleanup.",
    relatedCapabilityIds: ["eco-cap-creative"],
    displayPriority: 8,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-python-fastapi",
    sourceId: "fastapi",
    targetId: "python",
    relationshipType: "framework-of",
    direction: "directed",
    scope: "general-technical",
    publicDescription:
      "FastAPI uses Python type hints for async validation and OpenAPI generation.",
    relatedProjectIds: ["ai-voice-calling-agent"],
    relatedCapabilityIds: ["eco-cap-ai"],
    displayPriority: 9,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-python-openai",
    sourceId: "python",
    targetId: "openai-api",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription: "Specimen AI pipeline coordinating Python orchestration with OpenAI models.",
    relatedProjectIds: ["ai-voice-calling-agent"],
    relatedCapabilityIds: ["eco-cap-ai"],
    displayPriority: 10,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-fastapi-openai",
    sourceId: "fastapi",
    targetId: "openai-api",
    relationshipType: "used-in-project",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription: "Specimen webhook & speech endpoints bridging FastAPI to OpenAI APIs.",
    relatedProjectIds: ["ai-voice-calling-agent"],
    relatedCapabilityIds: ["eco-cap-ai"],
    displayPriority: 11,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-n8n-openai",
    sourceId: "n8n",
    targetId: "openai-api",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription: "Specimen workflow orchestration calling OpenAI reasoning steps from n8n.",
    relatedProjectIds: ["relay"],
    relatedCapabilityIds: ["eco-cap-ai"],
    displayPriority: 12,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-n8n-node",
    sourceId: "n8n",
    targetId: "nodejs",
    relationshipType: "runtime-for",
    direction: "directed",
    scope: "general-technical",
    publicDescription: "n8n runs on Node.js and extends webhook pipelines with custom JS/TS nodes.",
    relatedProjectIds: ["relay"],
    displayPriority: 13,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-nextjs-vercel",
    sourceId: "nextjs",
    targetId: "vercel",
    relationshipType: "integrates-with",
    direction: "undirected",
    scope: "general-technical",
    publicDescription: "Vercel deploys Next.js App Router builds with edge routing and previews.",
    displayPriority: 14,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-node-docker",
    sourceId: "nodejs",
    targetId: "docker",
    relationshipType: "related-technology",
    direction: "undirected",
    scope: "general-technical",
    publicDescription:
      "Docker packages Node.js services and dependencies into reproducible containers.",
    displayPriority: 15,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-postgres-redis",
    sourceId: "postgresql",
    targetId: "redis",
    relationshipType: "related-technology",
    direction: "undirected",
    scope: "general-technical",
    publicDescription:
      "Redis commonly complements PostgreSQL for caching and background queue state.",
    displayPriority: 16,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-figma-tailwind",
    sourceId: "figma",
    targetId: "tailwindcss",
    relationshipType: "related-technology",
    direction: "undirected",
    scope: "general-technical",
    publicDescription:
      "Design tokens defined in Figma map cleanly to Tailwind CSS theme variables.",
    relatedCapabilityIds: ["eco-cap-creative"],
    displayPriority: 17,
    ownerApproved: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "rel-hidden-draft",
    sourceId: "typescript",
    targetId: "figma",
    relationshipType: "related-technology",
    direction: "undirected",
    scope: "owner-verified",
    publicDescription: "HIDDEN_DRAFT_RELATIONSHIP_MUST_NOT_RENDER",
    ownerApproved: false,
    published: false,
    devSpecimen: true,
    privateNotes: "PRIVATE_RELATIONSHIP_NOTE_MUST_NEVER_LEAK",
  },
];

export interface EcosystemPlaygroundProps {
  view?: string;
  standalone?: boolean;
}

/**
 * Dev-Only Section 90 Interactive Technology Ecosystem Playground.
 * Strictly unreachable in production (`/design-system` returns HTTP 404).
 */
export function EcosystemPlayground({ view, standalone = false }: EcosystemPlaygroundProps) {
  const [drawerState, setDrawerState] = useState<{
    technology: PublishedTechnology;
    trigger: HTMLElement | null;
  } | null>(null);

  const isReducedView = view === "reduced";
  const isNoRelationsView = view === "no-relations";
  const isDenseView = view === "dense";
  const isEmptyView = view === "empty";
  const forcedMode: EcosystemViewMode | undefined =
    view === "orbit" || view === "connections" || view === "list" ? view : undefined;

  const { skillsData, graph } = useMemo(() => {
    const techs = isEmptyView
      ? []
      : isDenseView
        ? [...STANDARD_TECHS, ...EXTRA_DENSE_TECHS]
        : STANDARD_TECHS;

    const skills = buildSkillsPageData({
      technologies: techs,
      capabilities: isEmptyView ? [] : SPECIMEN_CAPABILITIES,
      projectMap: ECO_DEV_PROJECTS,
      experienceMap: ECO_DEV_EXPERIENCES,
      credentialMap: ECO_DEV_CREDENTIALS,
      allowDevSpecimens: true,
    });

    const builtGraph = getTechnologyGraph({
      skillsData: skills,
      relationships: isNoRelationsView || isEmptyView ? [] : SPECIMEN_RELATIONSHIPS,
      allowDevSpecimens: true,
    });

    return { skillsData: skills, graph: builtGraph };
  }, [isEmptyView, isDenseView, isNoRelationsView]);

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      id="ecosystem-playground"
      aria-labelledby="eco-playground-heading"
      data-ecosystem-playground=""
      className="overflow-x-clip border-t border-[var(--color-border-light)] bg-[var(--color-white)] text-[var(--color-charcoal)]"
    >
      <div className="about-container py-16">
        <p className="sk-eyebrow">Prompt 27 — Section 90 Development Specimen</p>
        <HeadingTag id="eco-playground-heading" className="sk-section-heading mt-3">
          Interactive Technology Ecosystem Playground
        </HeadingTag>
        <p className="sk-section-supporting">
          Non-authentic development fixtures verifying all 32 Prompt 27 items: central node,
          concentric orbital rings, upright HTML technology nodes, single-SVG Bézier connection
          paths, one-shot Electric Blue data beams, Orbit/Connections/List mode switching, category
          clusters, project &amp; capability focus, compact finder, pause/resume motion controls,
          reset view, reused TechnologyDetailsDrawer, reduced-motion, missing-relationship fallback,
          and dense 20-node collision prevention.
        </p>

        {/* Visual Node States Specimen Strip */}
        {!isEmptyView ? (
          <div className="mt-8 rounded-xl bg-[var(--color-charcoal)] p-5 text-[var(--color-white)]">
            <p className="eco-eyebrow mb-4">Node visual states specimen</p>
            <div className="flex flex-wrap items-center gap-6">
              {(
                [
                  { label: "Default", state: "default" },
                  { label: "Selected", state: "selected" },
                  { label: "Connected", state: "connected" },
                  { label: "De-emphasized", state: "dimmed" },
                ] as const
              ).map((item) => (
                <div key={item.state} className="flex flex-col items-center gap-2">
                  <div
                    data-node-state={item.state}
                    className="eco-node-btn !transform-none cursor-default"
                  >
                    <span className="eco-node-disc">
                      <TechnologyIcon
                        icon={TECHNOLOGIES.react.icon}
                        brandColor={TECHNOLOGIES.react.brandColor}
                        size="sm"
                        colorMode={item.state === "default" ? "monochrome" : "brand"}
                        surface="dark"
                      />
                    </span>
                    <span className="eco-node-label">{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-6 text-sm text-[var(--color-muted-dark-text)]">
            Empty graph specimen: TechnologyEcosystemSection cleanly omits rendering when fewer than
            2 owner-approved technologies exist.
          </p>
        )}
      </div>

      <TechnologyEcosystemSection
        graph={graph}
        sectionId="ecosystem-specimen"
        headingAs="h2"
        initialViewMode={forcedMode}
        precedingSurface="light"
        onOpenTechnologyDetails={(technology, trigger) => setDrawerState({ technology, trigger })}
        isExternalModalOpen={drawerState !== null}
        readDeepLink={false}
        disableMotion={isReducedView}
        disableTransition
      />

      <TechnologyDetailsDrawer
        technology={drawerState?.technology ?? null}
        triggerElement={drawerState?.trigger ?? null}
        onClose={() => setDrawerState(null)}
        onSelectPeerTechnology={(peerId) => {
          const peer = skillsData.technologies.find((t) => t.id === peerId);
          if (peer) {
            setDrawerState((prev) => ({
              technology: peer,
              trigger: prev?.trigger ?? null,
            }));
          }
        }}
        disableMotion={isReducedView}
        disableTransition
      />
    </section>
  );
}
