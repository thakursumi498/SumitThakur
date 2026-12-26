"use client";

import { useMemo, useState } from "react";
import { HomeSkillsPreview } from "@/components/home/HomeSkillsPreview";
import { SkillsPage, TechnologyIcon } from "@/components/skills";
import { TECHNOLOGIES, type TechnologyId } from "@/config/technologies";
import { buildSkillsPageData } from "@/lib/technologies/selectors";
import type {
  EngineeringCapability,
  TechnologyRecord,
  TechnologyRelatedCredential,
  TechnologyRelatedExperience,
  TechnologyRelatedProject,
} from "@/types/technology";

const DEV_PROJECTS = new Map<string, TechnologyRelatedProject>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "Enterprise SaaS",
      href: "/work/staffsphere",
      usageSummary: "Specimen usage note: typed frontend & API contract fixture.",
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
      usageSummary: "Specimen usage note: automated messaging workflow fixture.",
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
      usageSummary: "Specimen usage note: conversational LLM pipeline fixture.",
    },
  ],
]);

const DEV_EXPERIENCES = new Map<string, TechnologyRelatedExperience>([
  [
    "dev-exp-1",
    {
      id: "dev-exp-1",
      anchor: "experience-dev-specimen",
      roleTitle: "Specimen Full-Stack Role",
      companyName: "Example Engineering Studio",
      periodDisplay: "Dev Specimen Period",
      href: "/experience",
    },
  ],
]);

const DEV_CREDENTIALS = new Map<string, TechnologyRelatedCredential>([
  [
    "dev-cred-1",
    {
      id: "dev-cred-1",
      title: "Specimen Cloud Architecture Credential",
      issuerName: "Example Authority",
      verificationUrl: "https://example.com/verify/specimen",
    },
  ],
]);

function makeSpecimenTech(
  id: TechnologyId,
  overrides: Partial<TechnologyRecord> & {
    usageStatus: TechnologyRecord["usageStatus"];
    featured: boolean;
    displayOrder: number;
  }
): TechnologyRecord {
  const base = TECHNOLOGIES[id];
  return {
    id: base.id,
    slug: base.slug,
    name: base.name,
    shortName: base.shortName,
    description: base.description,
    categoryIds: base.categoryIds,
    primaryCategoryId: base.primaryCategoryId,
    icon: base.icon,
    brandColor: base.brandColor,
    officialUrl: base.officialUrl,
    documentationUrl: base.documentationUrl,
    aliases: base.aliases,
    relatedTechnologyIds: base.relatedTechnologyIds,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
    ...overrides,
  };
}

const SPECIMEN_TECHNOLOGIES: readonly TechnologyRecord[] = [
  makeSpecimenTech("typescript", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 1,
    experienceContext: "Specimen context: strict TypeScript boundaries across full-stack apps.",
    relatedProjectIds: ["staffsphere", "relay"],
    relatedExperienceIds: ["dev-exp-1"],
  }),
  makeSpecimenTech("nextjs", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 2,
    experienceContext: "Specimen context: App Router architecture, server boundaries & SEO.",
    relatedProjectIds: ["staffsphere"],
    relatedExperienceIds: ["dev-exp-1"],
  }),
  makeSpecimenTech("react", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 3,
    experienceContext: "Specimen context: reusable component systems and accessible state.",
    relatedProjectIds: ["staffsphere", "relay"],
  }),
  makeSpecimenTech("tailwindcss", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 4,
    experienceContext: "Specimen context: design token systems and responsive layouts.",
    relatedProjectIds: ["staffsphere"],
  }),
  makeSpecimenTech("nodejs", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 5,
    experienceContext: "Specimen context: server APIs, webhook handlers, and automation jobs.",
    relatedProjectIds: ["relay"],
    relatedExperienceIds: ["dev-exp-1"],
  }),
  makeSpecimenTech("postgresql", {
    usageStatus: "project-based",
    featured: true,
    displayOrder: 6,
    experienceContext: "Specimen context: structured relational models and query discipline.",
    relatedProjectIds: ["staffsphere"],
  }),
  makeSpecimenTech("python", {
    usageStatus: "regular",
    featured: true,
    displayOrder: 7,
    experienceContext: "Specimen context: AI pipelines, FastAPI endpoints, and scripting.",
    relatedProjectIds: ["ai-voice-calling-agent"],
  }),
  makeSpecimenTech("gsap", {
    usageStatus: "primary",
    featured: true,
    displayOrder: 8,
    experienceContext: "Specimen context: ScrollTrigger, SplitText, and Flip choreography.",
  }),
  makeSpecimenTech("fastapi", {
    usageStatus: "project-based",
    featured: false,
    displayOrder: 9,
    relatedProjectIds: ["ai-voice-calling-agent"],
  }),
  makeSpecimenTech("openai-api", {
    usageStatus: "project-based",
    featured: false,
    displayOrder: 10,
    relatedProjectIds: ["ai-voice-calling-agent", "relay"],
  }),
  makeSpecimenTech("n8n", {
    usageStatus: "project-based",
    featured: false,
    displayOrder: 11,
    relatedProjectIds: ["relay"],
  }),
  makeSpecimenTech("docker", {
    usageStatus: "familiar",
    featured: false,
    displayOrder: 12,
    relatedCertificationIds: ["dev-cred-1"],
  }),
  makeSpecimenTech("vercel", {
    usageStatus: "regular",
    featured: false,
    displayOrder: 13,
    relatedCertificationIds: ["dev-cred-1"],
  }),
  makeSpecimenTech("lenis", {
    usageStatus: "regular",
    featured: false,
    displayOrder: 14,
  }),
  makeSpecimenTech("redis", {
    usageStatus: "exploring",
    featured: false,
    displayOrder: 15,
    experienceContext: "Specimen exploring entry: queue coordination and caching patterns.",
  }),
  {
    id: "dev-missing-icon-tech",
    slug: "dev-missing-icon-tech",
    name: "Edge Runtime Specimen",
    shortName: "ER",
    description:
      "Specimen verifying graceful monogram fallback when no SVG vector icon is provided.",
    categoryIds: ["cloud-devops"],
    primaryCategoryId: "cloud-devops",
    icon: {
      type: "monogram",
      monogram: "ER",
    },
    brandColor: "#455CE9",
    officialUrl: "https://example.com/edge",
    aliases: ["edge", "fallback"],
    usageStatus: "exploring",
    featured: false,
    displayOrder: 16,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "dev-hidden-draft-tech",
    slug: "dev-hidden-draft-tech",
    name: "HIDDEN DRAFT TECH MUST NOT RENDER",
    shortName: "HD",
    description: "Unpublished draft record.",
    categoryIds: ["tools"],
    primaryCategoryId: "tools",
    icon: { type: "monogram", monogram: "HD" },
    brandColor: "#1C1D20",
    officialUrl: "https://example.com",
    usageStatus: "familiar",
    featured: false,
    displayOrder: 17,
    approvalStatus: "draft",
    published: false,
    devSpecimen: true,
    privateNotes: "PRIVATE_TECH_NOTE_MUST_NEVER_LEAK",
  },
];

const SPECIMEN_CAPABILITIES: readonly EngineeringCapability[] = [
  {
    id: "cap-fullstack",
    slug: "full-stack-web-development",
    title: "Full-Stack Web Engineering",
    description:
      "Specimen capability illustrating structured UI layers, server boundaries, and relational persistence working as one maintainable system.",
    category: "frontend",
    technologyIds: ["typescript", "nextjs", "react", "nodejs", "postgresql"],
    relatedProjectIds: ["staffsphere"],
    approvedEvidenceSummary: "Specimen evidence: verified across canonical case study fixtures.",
    displayOrder: 1,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "cap-ai-automation",
    slug: "ai-workflow-automation",
    title: "AI & Workflow Automation",
    description:
      "Specimen capability combining structured LLM APIs, webhook triggers, and voice/messaging orchestration.",
    category: "ai-ml",
    technologyIds: ["python", "fastapi", "openai-api", "n8n"],
    relatedProjectIds: ["ai-voice-calling-agent", "relay"],
    displayOrder: 2,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "cap-creative-dev",
    slug: "creative-frontend-development",
    title: "Creative Frontend Engineering",
    description:
      "Specimen capability pairing editorial typography, GSAP Flip/ScrollTrigger/SplitText motion, and accessible reduced-motion fallbacks.",
    category: "creative",
    technologyIds: ["react", "tailwindcss", "gsap", "lenis"],
    displayOrder: 3,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
];

export interface SkillsPlaygroundProps {
  view?: string;
  standalone?: boolean;
}

/**
 * Dev-Only Section 87 Skills & Technology Ecosystem Playground.
 * Strictly unreachable in production (`/design-system` returns HTTP 404).
 */
export function SkillsPlayground({ view, standalone = false }: SkillsPlaygroundProps) {
  const [showMarquee, setShowMarquee] = useState(true);
  const isReducedView = view === "reduced";
  const isEmptyView = view === "empty";

  const specimenData = useMemo(
    () =>
      buildSkillsPageData({
        technologies: isEmptyView ? [] : SPECIMEN_TECHNOLOGIES,
        capabilities: isEmptyView ? [] : SPECIMEN_CAPABILITIES,
        projectMap: DEV_PROJECTS,
        experienceMap: DEV_EXPERIENCES,
        credentialMap: DEV_CREDENTIALS,
        allowDevSpecimens: true,
      }),
    [isEmptyView]
  );

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      id="skills-playground"
      aria-labelledby="sk-playground-heading"
      data-skills-playground=""
      className="overflow-x-clip border-t border-[var(--color-border-light)] bg-[var(--color-white)] text-[var(--color-charcoal)]"
    >
      <div className="about-container py-16">
        <p className="sk-eyebrow">Prompt 26 — Section 87 Development Specimen</p>
        <HeadingTag id="sk-playground-heading" className="sk-section-heading mt-3">
          Skills &amp; Technology Ecosystem Playground
        </HeadingTag>
        <p className="sk-section-supporting">
          Non-authentic development fixtures verifying all 28 Prompt 26 items (Skills hero, featured
          stack, monochrome &amp; brand icons, missing icon fallback, category filters, alias
          search, usage filter, result counts, Grid/List GSAP Flip transitions, native dialog
          details drawer with projects/experience/credentials/peer jumps, Engineering Capabilities,
          Currently Exploring, Logo Marquee, Homepage Skills Preview, Skills Conclusion, reduced
          motion &amp; empty fallback).
        </p>

        {!isEmptyView ? (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowMarquee((v) => !v)}
              aria-pressed={showMarquee}
              className="type-body-sm min-h-11 cursor-pointer rounded-full border border-[var(--color-border-light)] px-4 py-2 hover:border-[var(--color-electric-blue)]"
            >
              Logo marquee: {showMarquee ? "On" : "Off"}
            </button>

            {/* Monochrome vs Brand vs Monogram Icon Specimen Strip */}
            <div className="flex flex-wrap items-center gap-4 border border-[var(--color-border-light)] px-4 py-2">
              <span className="sk-eyebrow">Icon modes:</span>
              <span className="inline-flex items-center gap-2 text-sm">
                <TechnologyIcon
                  icon={TECHNOLOGIES.typescript.icon}
                  brandColor={TECHNOLOGIES.typescript.brandColor}
                  colorMode="monochrome"
                  size="sm"
                />
                Monochrome
              </span>
              <span className="inline-flex items-center gap-2 text-sm">
                <TechnologyIcon
                  icon={TECHNOLOGIES.typescript.icon}
                  brandColor={TECHNOLOGIES.typescript.brandColor}
                  colorMode="brand"
                  size="sm"
                />
                Brand
              </span>
              <span className="inline-flex items-center gap-2 text-sm">
                <TechnologyIcon icon={{ type: "monogram", monogram: "FB" }} size="sm" />
                Fallback
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <SkillsPage
        data={specimenData}
        headingAs={standalone ? "h2" : "h2"}
        syncUrl={false}
        showMarquee={showMarquee}
        disableMotion={isReducedView}
        disableTransition
      />

      {!isEmptyView ? (
        <HomeSkillsPreview
          technologies={specimenData.featuredTechnologies}
          headingAs={standalone ? "h2" : "h3"}
          disableMotion={isReducedView}
          disableTransition
        />
      ) : null}
    </section>
  );
}
