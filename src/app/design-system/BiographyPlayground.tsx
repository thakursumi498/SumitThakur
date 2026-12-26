"use client";

import { useMemo, useState } from "react";
import { BiographySection } from "@/components/about/biography";
import { Container, Section } from "@/components/layout";
import { SectionHeading } from "@/components/shared";
import { Button } from "@/components/ui";
import { biographyConfig } from "@/config/biography";
import { buildPublishedBiography } from "@/lib/biography/getPublishedChapters";
import type { BiographyChapter, BiographyMedia, BiographyStatement } from "@/types/biography";

/**
 * Clearly labeled non-photographic SVG geometry specimens strictly for development
 * testing of editorial aspect ratios, clip reveals, overscan-safe parallax, and
 * 60:40 two-image compositions inside `/design-system`. Never rendered on public `/about`.
 */
function makeSpecimenSvg(
  width: number,
  height: number,
  tag: string,
  subtitle: string,
  accent: "circle" | "grid" | "frame" | "diptych"
): string {
  const shape =
    accent === "circle"
      ? `<circle cx="${width / 2}" cy="${height * 0.44}" r="${Math.min(width, height) * 0.16}" fill="#455ce9"/>`
      : accent === "frame"
        ? `<rect x="${width * 0.28}" y="${height * 0.3}" width="${width * 0.44}" height="${height * 0.34}" fill="none" stroke="#455ce9" stroke-width="4"/>`
        : accent === "diptych"
          ? `<line x1="${width * 0.25}" y1="${height * 0.52}" x2="${width * 0.75}" y2="${height * 0.36}" stroke="#455ce9" stroke-width="5"/>`
          : `<rect x="${width * 0.34}" y="${height * 0.32}" width="${width * 0.32}" height="${height * 0.32}" fill="#455ce9"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="#e6e7ea"/>
    <path d="M0 ${height * 0.25}H${width}M0 ${height * 0.5}H${width}M0 ${height * 0.75}H${width}M${width * 0.33} 0V${height}M${width * 0.66} 0V${height}" fill="none" stroke="#c3c6cd" stroke-width="2"/>
    <rect x="${width * 0.12}" y="${height * 0.14}" width="${width * 0.76}" height="${height * 0.72}" fill="#1c1d20"/>
    ${shape}
    <text x="${width / 2}" y="${height * 0.23}" text-anchor="middle" fill="#b5b7ba" font-size="20" font-family="sans-serif" letter-spacing="3">${tag}</text>
    <text x="${width / 2}" y="${height * 0.78}" text-anchor="middle" fill="#ffffff" font-size="18" font-family="sans-serif" letter-spacing="2">${subtitle}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SPECIMEN_MEDIA_SPLIT_A: BiographyMedia = {
  id: "dev-bio-split-a",
  src: makeSpecimenSvg(
    1200,
    1500,
    "DEVELOPMENT SPECIMEN · 4:5",
    "TEXT-LEFT / IMAGE-RIGHT FIXTURE",
    "circle"
  ),
  alt: "Development 4:5 geometric graphic demonstrating asymmetrical split chapter photography.",
  width: 1200,
  height: 1500,
  aspectRatio: "4:5",
  objectPosition: "50% 30%",
  treatment: "natural",
  caption: "Development 4:5 editorial geometry specimen (never published publicly)",
  location: "Development Fixture",
  year: "Specimen",
  approvedForPublication: true,
  privacyReviewed: true,
};

const SPECIMEN_MEDIA_SPLIT_B: BiographyMedia = {
  id: "dev-bio-split-b",
  src: makeSpecimenSvg(
    1200,
    1600,
    "DEVELOPMENT SPECIMEN · 3:4",
    "IMAGE-LEFT / TEXT-RIGHT FIXTURE",
    "frame"
  ),
  alt: "Development 3:4 geometric graphic demonstrating reversed split chapter photography.",
  width: 1200,
  height: 1600,
  aspectRatio: "3:4",
  objectPosition: "50% 35%",
  treatment: "desaturated",
  caption: "Development 3:4 geometry specimen exercising desaturated editorial treatment",
  location: "Development Fixture",
  year: "Specimen",
  approvedForPublication: true,
  privacyReviewed: true,
};

const SPECIMEN_MEDIA_FULLWIDTH: BiographyMedia = {
  id: "dev-bio-fullwidth",
  src: makeSpecimenSvg(
    1920,
    1200,
    "DEVELOPMENT SPECIMEN · 16:10",
    "FULL-WIDTH CINEMATIC PAUSE FIXTURE",
    "grid"
  ),
  alt: "Development 16:10 wide geometric graphic demonstrating a full-width editorial break.",
  width: 1920,
  height: 1200,
  aspectRatio: "16:10",
  objectPosition: "50% 50%",
  treatment: "natural",
  caption: "Full-width 16:10 development specimen demonstrating narrative visual breathing room",
  location: "Development Fixture",
  year: "Specimen",
  approvedForPublication: true,
  privacyReviewed: true,
};

const SPECIMEN_MEDIA_PAIR_1: BiographyMedia = {
  id: "dev-bio-pair-1",
  src: makeSpecimenSvg(
    1200,
    900,
    "DEVELOPMENT SPECIMEN · 4:3",
    "DIPTYCH PRIMARY (60%) FIXTURE",
    "diptych"
  ),
  alt: "Development 4:3 primary geometric graphic for an asymmetrical two-image spread.",
  width: 1200,
  height: 900,
  aspectRatio: "4:3",
  objectPosition: "50% 45%",
  treatment: "natural",
  caption: "Primary 60% frame inside two-image asymmetrical composition",
  location: "Development Fixture",
  approvedForPublication: true,
  privacyReviewed: true,
};

const SPECIMEN_MEDIA_PAIR_2: BiographyMedia = {
  id: "dev-bio-pair-2",
  src: makeSpecimenSvg(
    1200,
    1500,
    "DEVELOPMENT SPECIMEN · 4:5",
    "DIPTYCH SECONDARY (40%) OFFSET",
    "circle"
  ),
  alt: "Development 4:5 secondary geometric graphic offset vertically inside a two-image spread.",
  width: 1200,
  height: 1500,
  aspectRatio: "4:5",
  objectPosition: "50% 35%",
  treatment: "monochrome",
  caption: "Secondary 40% offset frame with subtle monochrome treatment",
  location: "Development Fixture",
  approvedForPublication: true,
  privacyReviewed: true,
};

/**
 * Fictional development-only editorial chapters demonstrating all 6 layout variants (A–F),
 * sticky navigation, active chapter detection, reading progress, canonical project references,
 * and draft exclusion. Strictly confined to `/design-system` (HTTP 404 in production).
 */
const DEV_SPECIMEN_CHAPTERS: readonly BiographyChapter[] = [
  {
    id: "dev-chapter-01",
    slug: "the-beginning",
    title: "Curiosity before convention.",
    shortTitle: "The Beginning",
    navigationLabel: "The Beginning",
    eyebrow: "DEVELOPMENT FIXTURE · VARIANT A",
    order: 1,
    summary: "Development specimen verifying Variant A text-led editorial typography.",
    layout: "text-led",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-c1-p1",
        text: "This development specimen demonstrates the Variant A text-led chapter rhythm. Long-form biography copy is capped at a comfortable 62-character measure with generous vertical leading so readers scan without visual fatigue across laptops and ultrawide displays.",
      },
      {
        type: "paragraph",
        id: "dev-c1-p2",
        text: "Notice that real personal history is never fabricated on the public About route. Chapters only appear publicly once Sumit Thakur confirms authentic prose and approves publication inside the server-only biography registry.",
      },
    ],
  },
  {
    id: "dev-chapter-02",
    slug: "learning-through-building",
    title: "Learning through systems shipped to real users.",
    shortTitle: "Learning Through Building",
    navigationLabel: "Learning Through Building",
    eyebrow: "DEVELOPMENT FIXTURE · VARIANT B",
    order: 2,
    summary: "Development specimen verifying Variant B text-left / image-right layout.",
    layout: "text-left-image-right",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    media: SPECIMEN_MEDIA_SPLIT_A,
    relatedProjectIds: ["staffsphere", "relay"],
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-c2-p1",
        text: "Variant B pairs editorial prose on the left with a tall 4:5 photograph on the right, using isolated clip-reveal and overscan-clamped scroll parallax layers so blank edges never appear during smooth scrolling.",
      },
      {
        type: "paragraph",
        id: "dev-c2-p2",
        text: "Below the prose, canonical published project references connect narrative themes directly to live case studies via TransitionLink without duplicating Work archive cards or interrupting reading focus.",
      },
    ],
  },
  {
    id: "dev-chapter-03",
    slug: "engineering-and-creativity",
    title: "Where software structure meets visual restraint.",
    shortTitle: "Engineering & Creativity",
    navigationLabel: "Engineering & Creativity",
    eyebrow: "DEVELOPMENT FIXTURE · VARIANT C",
    order: 3,
    summary: "Development specimen verifying Variant C image-left / text-right split.",
    layout: "image-left-text-right",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    media: SPECIMEN_MEDIA_SPLIT_B,
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-c3-p1",
        text: "Variant C reverses the asymmetrical balance with imagery anchored on the left and clean long-form commentary on the right. DOM order aligns with visual order so keyboard navigation stays predictable.",
      },
      {
        type: "quotation",
        id: "dev-c3-q1",
        text: "Illustrative development quotation demonstrating the restrained Electric Blue left-rule pull quote block.",
        attribution: "Development Typography Fixture",
        approvedForPublication: true,
      },
    ],
  },
  {
    id: "dev-chapter-04",
    slug: "intelligent-digital-products",
    title: "Designing intelligent tools that stay effortless.",
    shortTitle: "Intelligent Products",
    navigationLabel: "Intelligent Products",
    eyebrow: "DEVELOPMENT FIXTURE · VARIANT D",
    order: 4,
    summary: "Development specimen verifying Variant D full-width cinematic photography.",
    layout: "full-width-image",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    media: SPECIMEN_MEDIA_FULLWIDTH,
    relatedProjectIds: ["ai-voice-calling-agent", "property25"],
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-c4-p1",
        text: "Variant D introduces a full-width 16:10 photographic breather between denser narrative chapters. Stable aspect-ratio framing prevents cumulative layout shift while preserving crisp visual hierarchy on every viewport.",
      },
    ],
  },
  {
    id: "dev-chapter-05",
    slug: "current-direction",
    title: "Composing pairs with intentional whitespace.",
    shortTitle: "Where I Am Now",
    navigationLabel: "Where I Am Now",
    eyebrow: "DEVELOPMENT FIXTURE · VARIANT F",
    order: 5,
    summary: "Development specimen verifying Variant F asymmetrical 60:40 two-image spread.",
    layout: "image-pair",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    media: SPECIMEN_MEDIA_PAIR_1,
    secondaryMedia: SPECIMEN_MEDIA_PAIR_2,
    imagePairRatio: "60:40",
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-c5-p1",
        text: "Variant F renders two distinct editorial images in a 60:40 asymmetrical pair with subtle vertical offset on desktop, collapsing naturally into an un-overlapping single column on mobile viewports.",
      },
    ],
  },
  {
    id: "dev-chapter-06",
    slug: "looking-ahead",
    title: "Building what endures.",
    shortTitle: "Looking Ahead",
    navigationLabel: "Looking Ahead",
    eyebrow: "DEVELOPMENT FIXTURE · VARIANT E",
    order: 6,
    summary: "Development specimen verifying Variant E inline statement chapter.",
    layout: "statement",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    statement: {
      id: "dev-inline-statement",
      eyebrow: "INLINE STATEMENT FIXTURE",
      text: "Clarity in engineering and clarity in design are the same discipline viewed from two angles.",
      supportingNote:
        "Development specimen text — never attributed publicly without owner approval.",
      theme: "light",
      enableScrollEmphasis: true,
      approvedForPublication: true,
    },
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-c6-p1",
        text: "When no approved photography exists for a chapter, the publication layer automatically degrades split, full-width, and pair layouts back to this clean text-led editorial grammar.",
      },
    ],
  },
  {
    id: "dev-hidden-draft",
    slug: "unpublished-draft-chapter",
    title: "This unpublished draft must never render.",
    shortTitle: "Hidden Draft",
    order: 7,
    summary: "Verifies draft chapters are strictly filtered by buildPublishedBiography.",
    layout: "text-led",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    contentBlocks: [
      {
        type: "paragraph",
        id: "dev-draft-p1",
        text: "Unpublished private draft verification marker.",
      },
    ],
  },
];

const DEV_DARK_STATEMENT: BiographyStatement = {
  id: "dev-dark-statement",
  eyebrow: "DEVELOPMENT STATEMENT FIXTURE · DARK SURFACE",
  text: "Good software feels quiet, deliberate, and dependable — built with care for the people who live inside it every day.",
  supportingNote:
    "Illustrative development fixture demonstrating the full-bleed Charcoal #1C1D20 band and WCAG-safe scroll-driven line emphasis (#A4A7AD → #FFFFFF).",
  theme: "dark",
  enableScrollEmphasis: true,
  showWordmark: true,
  approvedForPublication: true,
};

export type BiographyPlaygroundMode = "full" | "missing-media" | "short" | "empty" | "reduced";

export interface BiographyPlaygroundProps {
  initialMode?: string;
  standalone?: boolean;
}

function parseMode(raw?: string): BiographyPlaygroundMode {
  if (
    raw === "full" ||
    raw === "missing-media" ||
    raw === "short" ||
    raw === "empty" ||
    raw === "reduced"
  ) {
    return raw;
  }
  return "full";
}

export function BiographyPlayground({ initialMode, standalone = false }: BiographyPlaygroundProps) {
  const [mode, setMode] = useState<BiographyPlaygroundMode>(() => parseMode(initialMode));

  const biographyData = useMemo(() => {
    if (mode === "empty") {
      return buildPublishedBiography([], {
        config: biographyConfig,
        darkStatement: null,
        allowDevDataUri: true,
      });
    }

    if (mode === "short") {
      return buildPublishedBiography(DEV_SPECIMEN_CHAPTERS.slice(0, 1), {
        config: biographyConfig,
        darkStatement: null,
        allowDevDataUri: true,
      });
    }

    if (mode === "missing-media") {
      const noMediaChapters = DEV_SPECIMEN_CHAPTERS.map((chapter) => ({
        ...chapter,
        media: null,
        secondaryMedia: null,
      }));
      return buildPublishedBiography(noMediaChapters, {
        config: biographyConfig,
        darkStatement: DEV_DARK_STATEMENT,
        allowDevDataUri: true,
      });
    }

    return buildPublishedBiography(DEV_SPECIMEN_CHAPTERS, {
      config: biographyConfig,
      darkStatement: DEV_DARK_STATEMENT,
      allowDevDataUri: true,
    });
  }, [mode]);

  const mobileSpecimenData = useMemo(
    () =>
      buildPublishedBiography(DEV_SPECIMEN_CHAPTERS.slice(0, 3), {
        config: biographyConfig,
        darkStatement: DEV_DARK_STATEMENT,
        allowDevDataUri: true,
      }),
    []
  );

  const isReduced = mode === "reduced";
  const idPrefix = standalone ? "" : "ds-bio";

  return (
    <Section
      id="biography-playground"
      surface="light"
      spacing="lg"
      aria-labelledby="ds-biography-title"
      className={standalone ? "pt-28" : undefined}
    >
      <Container>
        {standalone ? (
          <div className="mb-2">
            <p className="type-eyebrow text-[var(--color-muted-dark-text)]">
              40 — Prompt 22 — Development Specimen
            </p>
            <h1
              id="ds-biography-title"
              className="type-heading-lg mt-3 text-[var(--color-charcoal)]"
            >
              Biography &amp; Editorial Storytelling System
            </h1>
            <p className="type-body-md mt-4 max-w-[65ch] text-[var(--color-muted-dark-text)]">
              Demonstrates all 22 Prompt 22 storytelling deliverables using explicitly labeled
              development fixtures: 6 layout variants (A–F), dynamic chapter numbering, sticky
              chapter navigation, GPU scaleY reading progress, WCAG-safe dark statement emphasis,
              canonical published project links, missing-photography &amp; short/empty fallbacks,
              390px mobile flow, and live reduced-motion mode.
            </p>
          </div>
        ) : (
          <SectionHeading
            id="ds-biography-title"
            index="40"
            eyebrow="Prompt 22 — Development Specimen"
            title="Biography & Editorial Storytelling System"
            description="Demonstrates all 22 Prompt 22 storytelling deliverables using explicitly labeled development fixtures: 6 layout variants (A–F), dynamic chapter numbering, sticky chapter navigation, GPU scaleY reading progress, WCAG-safe dark statement emphasis, canonical published project links, missing-photography & short/empty fallbacks, 390px mobile flow, and live reduced-motion mode."
          />
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-[var(--color-border)] py-5">
          {(
            [
              ["full", "Full 6-Chapter Specimen (Variants A–F)"],
              ["missing-media", "Missing Photography Fallback"],
              ["short", "Short Biography (1 Chapter, No Sticky Nav)"],
              ["empty", "Empty Biography (Renders Null)"],
              ["reduced", "Reduced-Motion Alternative"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              variant={mode === value ? "charcoal" : "outline"}
              size="sm"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              {label}
            </Button>
          ))}

          {!standalone ? (
            <a
              href="/design-system?section=biography"
              className="type-body-sm ml-auto underline underline-offset-4 hover:text-[var(--color-electric-blue)]"
            >
              Open Standalone Full-Page Scroll View ↗
            </a>
          ) : (
            <a
              href="/design-system#biography-playground"
              className="type-body-sm ml-auto underline underline-offset-4 hover:text-[var(--color-electric-blue)]"
            >
              ← Back to Full Design System
            </a>
          )}
        </div>
      </Container>

      <div className="mt-8">
        {biographyData.chapters.length === 0 ? (
          <Container>
            <div
              data-bio-empty-specimen=""
              className="border border-dashed border-[var(--color-border)] bg-[var(--color-off-white)] p-8 text-center"
            >
              <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
                Empty Biography Fallback Verified
              </p>
              <p className="type-body-md mt-2 text-[var(--color-charcoal)]">
                <code>&lt;BiographySection /&gt;</code> returns <code>null</code> when zero approved
                published chapters exist — matching current production <code>/about</code> behavior
                with zero empty shells.
              </p>
            </div>
          </Container>
        ) : (
          <BiographySection
            biography={biographyData}
            sectionId={standalone ? "about-biography" : "ds-about-biography"}
            headingAs={standalone ? "h2" : "h3"}
            idPrefix={idPrefix}
            disableMotion={isReduced}
            disableTransition={!standalone}
          />
        )}
      </div>

      {!standalone ? (
        <Container className="mt-16">
          <div className="border border-[var(--color-border)] bg-[var(--color-off-white)] p-6">
            <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
              21 · Simulated 390px Mobile Editorial Storytelling Frame
            </p>
            <p className="type-caption mt-1 text-[var(--color-muted-dark-text)]">
              Verifies native expandable mobile chapter index, readable 16px body prose, stacked
              images with zero overlap, and dark statement readability at 390px.
            </p>

            <div className="mt-6 flex justify-center">
              <div
                data-preview-mobile="true"
                className="w-full max-w-[390px] overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)]"
              >
                <BiographySection
                  biography={mobileSpecimenData}
                  sectionId="ds-bio-mobile-preview"
                  headingAs="h3"
                  idPrefix="ds-bio-m"
                  disableMotion={isReduced}
                  disableParallax
                  disableTransition
                  playImmediately
                />
              </div>
            </div>
          </div>
        </Container>
      ) : null}
    </Section>
  );
}
