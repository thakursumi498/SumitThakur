"use client";

import { useState } from "react";
import { Container, Section, Stack } from "@/components/layout";
import { ProjectCaseStudy } from "@/components/projects/case-study";
import { SectionHeading } from "@/components/shared";
import { Button, Eyebrow } from "@/components/ui";
import { defineProject, getPublishedProjects } from "@/lib/projects";
import type { Project } from "@/types";

/**
 * Unpublished development-only fixture records demonstrating every Prompt 17 Section 50 state.
 * These fixtures are NEVER added to `PROJECT_REGISTRY` and `/design-system` returns HTTP 404 in production.
 */
const FIXTURE_COMPLETE_LIGHT: Project = defineProject({
  id: "fixture-complete-light",
  slug: "fixture-complete-light",
  title: "Relay",
  subtitle:
    "Fixture demonstration — short title, complete metadata, external CTA, and dynamic sections.",
  summary:
    "Fixture summary demonstrating full-width editorial typography, multi-column verified metadata, validated public links, and modular data-driven storytelling sections.",
  description:
    "This unpublished development fixture validates how the reusable case study template composes rich technical sections alongside minimal visual spacing without fabricating production portfolio metrics.",
  primaryCategory: "AI & Automation",
  categories: ["ai-automation", "full-stack", "digital-products"],
  tags: ["Fixture Demo", "Dynamic Sections", "Editorial Architecture"],
  role: "Lead Full-Stack Engineer (Fixture)",
  services: ["Architecture", "Frontend Engineering", "Automation"],
  technologies: ["Next.js", "TypeScript", "GSAP", "Tailwind CSS"],
  client: "Internal R&D Fixture",
  year: "2026 (Fixture)",
  duration: "12 Weeks (Fixture)",
  projectType: "Messaging & Automation Platform",
  featured: false,
  published: false,
  displayOrder: 901,
  status: "completed",
  caseStudyStatus: "complete",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#1D222A",
    mediaBackground: "#F1F1F1",
    navigationTheme: "light",
    buttonTheme: "blue",
    textContrastMode: "dark-on-light",
  },
  links: {
    live: {
      label: "Live site",
      url: "https://example.com",
      type: "live",
      visibility: "public",
    },
    github: {
      label: "GitHub",
      url: "https://github.com/example",
      type: "github",
      visibility: "public",
    },
  },
  sections: [
    {
      id: "fx-challenge",
      type: "challenge",
      heading: "Unifying high-throughput workflows under an editorial interface",
      statement:
        "Fixture challenge statement testing clean asymmetric 7/5 layout and hairline list dividers.",
      points: [
        "Supports arbitrary section ordering without altering template components.",
        "Omits empty or hidden sections automatically without blank gaps.",
      ],
    },
    {
      id: "fx-solution",
      type: "solution",
      heading: "Modular TypeScript discriminated-union renderer",
      statement:
        "Fixture solution statement demonstrating exhaustive compile-time section dispatch.",
      theme: "off-white",
    },
    {
      id: "fx-features",
      type: "features",
      heading: "Core Capabilities (Fixture)",
      items: [
        {
          title: "Single Canonical Registry",
          description:
            "Propagates updates across Homepage, Work Archive, Sitemap, and Case Studies.",
        },
        {
          title: "Protocol-Validated External Links",
          description: "Rejects unsafe protocols and bypasses internal page transitions cleanly.",
        },
      ],
    },
    {
      id: "fx-stack",
      type: "technology-stack",
      heading: "Technology Breakdown (Fixture)",
      groups: [
        { category: "Frontend", items: ["Next.js App Router", "React 19", "TypeScript Strict"] },
        { category: "Motion & Scroll", items: ["GSAP 3.15", "SplitText", "Lenis"] },
      ],
    },
    {
      id: "fx-results",
      type: "results",
      heading: "Fixture Telemetry Sample",
      summary: "Clearly marked development fixture proving tabular outcome rendering.",
      theme: "off-white",
      items: [
        { label: "Template Reuse", value: "100%", note: "Single dynamic /work/[slug] route" },
        { label: "Data Sources", value: "1", note: "Canonical registry" },
      ],
    },
    {
      id: "fx-quote",
      type: "quote",
      quote: "Fixture editorial pull-quote validating typographic scale and attribution alignment.",
      attribution: "Fixture Reviewer",
      role: "Development Playground",
    },
  ],
  seo: {
    schemaType: "WebApplication",
  },
});

const FIXTURE_LONG_TITLE_DARK: Project = defineProject({
  id: "fixture-long-title-dark",
  slug: "fixture-long-title-dark",
  title: "Conversational AI Voice Calling Automation Platform",
  subtitle:
    "Fixture demonstration — long multi-line title, dark project theme, and partial metadata.",
  summary:
    "Fixture demonstrating natural multi-line display title wrapping without clipping or overflow, dark Charcoal theme tokens, partial metadata omission, and missing cover fallback.",
  primaryCategory: "Conversational AI",
  categories: ["ai-automation"],
  projectType: "Conversational AI System",
  featured: false,
  published: false,
  displayOrder: 902,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#1C1D20",
    foreground: "#FFFFFF",
    accent: "#455CE9",
    coverBackground: "#101113",
    mediaBackground: "#25262A",
    navigationTheme: "dark",
    buttonTheme: "blue",
    textContrastMode: "light-on-dark",
  },
  links: {},
  sections: [
    {
      id: "fx-dark-arch",
      type: "architecture",
      heading: "Streaming Architecture Foundation (Fixture)",
      summary:
        "Validates dark surface contrast tokens (--cs-bg, --cs-fg, --cs-muted, --cs-border) across dynamic section blocks.",
      components: [
        {
          name: "Canonical Project Registry",
          responsibility:
            "Single typed source of truth powering every route and navigation utility.",
        },
        {
          name: "Exhaustive Section Renderer",
          responsibility: "Renders only non-empty, visible discriminated-union sections safely.",
        },
      ],
    },
    {
      id: "fx-dark-lessons",
      type: "lessons-learned",
      heading: "Architectural Principles (Fixture)",
      items: [
        {
          title: "Never Fabricate Missing Metadata",
          insight: "Partial projects omit unverified years, clients, and links cleanly.",
        },
      ],
    },
  ],
  seo: {
    schemaType: "SoftwareApplication",
  },
});

const FIXTURE_BROKEN_COVER_FALLBACK: Project = defineProject({
  id: "fixture-broken-cover",
  slug: "fixture-broken-cover",
  title: "Missing Cover Recovery",
  summary: "Fixture verifying graceful cover image error recovery without broken browser icons.",
  primaryCategory: "Digital Brand",
  categories: ["web-development"],
  featured: false,
  published: false,
  displayOrder: 903,
  status: "unknown",
  caseStudyStatus: "draft",
  assets: {
    cover: {
      src: "/images/projects/__dev-missing-cover__/missing.webp",
      alt: "Intentional missing cover fixture",
      width: 1600,
      height: 900,
    },
  },
  seo: {
    schemaType: "CreativeWork",
  },
});

type FixturePreset = "complete-light" | "long-dark" | "missing-cover";

/**
 * Development-only Section 35 playground for Prompt 17 (Dynamic Project Case Study Architecture).
 * Demonstrates all 13 required states using actual production case study components and
 * clearly identified unpublished fixture records.
 */
export function CaseStudyPlayground() {
  const [activePreset, setActivePreset] = useState<FixturePreset>("complete-light");
  const [omitCover, setOmitCover] = useState(false);
  const [simulateMobile, setSimulateMobile] = useState(false);
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const publishedProjects = getPublishedProjects();
  const nextDemoProject = publishedProjects[0] ?? null;

  const activeProject =
    activePreset === "complete-light"
      ? FIXTURE_COMPLETE_LIGHT
      : activePreset === "long-dark"
        ? FIXTURE_LONG_TITLE_DARK
        : FIXTURE_BROKEN_COVER_FALLBACK;

  return (
    <Section
      surface="light"
      spacing="lg"
      id="case-study-playground"
      aria-labelledby="ds-case-study-playground"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-case-study-playground"
            index="35"
            eyebrow="Prompt 17 · Dynamic Project Case Study Architecture"
            title="Reusable Case Study Template & Section Renderer"
            description="Production ProjectCaseStudy template verified across short/long titles, complete vs partial metadata, light vs dark project themes, circular magnetic Live Site CTA, cover fallback recovery, dynamic discriminated-union sections, mobile framing, entrance replay, and reduced-motion mode — using unpublished fixture records."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant={activePreset === "complete-light" ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={activePreset === "complete-light"}
              onClick={() => {
                setActivePreset("complete-light");
                setReplayKey((k) => k + 1);
              }}
            >
              Fixture 1: Short Title · Light · Full Metadata &amp; Live CTA
            </Button>

            <Button
              variant={activePreset === "long-dark" ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={activePreset === "long-dark"}
              onClick={() => {
                setActivePreset("long-dark");
                setReplayKey((k) => k + 1);
              }}
            >
              Fixture 2: Long Title · Dark Theme · Partial Metadata
            </Button>

            <Button
              variant={activePreset === "missing-cover" ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={activePreset === "missing-cover"}
              onClick={() => {
                setActivePreset("missing-cover");
                setReplayKey((k) => k + 1);
              }}
            >
              Fixture 3: Broken Cover Image Recovery
            </Button>

            <Button
              variant={omitCover ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={omitCover}
              onClick={() => setOmitCover((prev) => !prev)}
            >
              Cover Mode: {omitCover ? "Omit When Missing" : "Neutral Matte Fallback"}
            </Button>

            <Button
              variant={simulateMobile ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={simulateMobile}
              onClick={() => setSimulateMobile((prev) => !prev)}
            >
              Viewport: {simulateMobile ? "390px Mobile Frame" : "Fluid Desktop"}
            </Button>

            <Button
              variant={simulateReducedMotion ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={simulateReducedMotion}
              onClick={() => setSimulateReducedMotion((prev) => !prev)}
            >
              Motion: {simulateReducedMotion ? "Reduced (Instant)" : "GSAP Entrance"}
            </Button>

            <Button variant="blue" size="sm" onClick={() => setReplayKey((k) => k + 1)}>
              Replay Entrance
            </Button>
          </div>

          <div className="space-y-3">
            <Eyebrow>
              Live Production Template Preview (Unpublished Fixture — Not in Published Registry)
            </Eyebrow>

            <div
              data-preview-mobile={simulateMobile ? "true" : undefined}
              className={
                simulateMobile
                  ? "mx-auto w-full max-w-[390px] overflow-hidden border border-[var(--color-border)]"
                  : "w-full overflow-hidden border border-[var(--color-border)]"
              }
            >
              <ProjectCaseStudy
                key={`${activeProject.id}-${replayKey}`}
                project={activeProject}
                nextProject={nextDemoProject}
                heroHeadingAs="h3"
                sectionHeadingAs="h4"
                omitCoverWhenMissing={omitCover}
                syncGlobalNavigation={false}
                disableMotion={simulateReducedMotion}
                disableTransition
                replayKey={replayKey}
              />
            </div>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
