"use client";

import { useMemo, useState } from "react";
import {
  AboutConclusion,
  AboutPageCoordinator,
  BeyondCodingSection,
  CoreValuesSection,
  FutureDirectionSection,
  LifestyleGallery,
  PersonalPhilosophySection,
  SignatureStatement,
} from "@/components/about";
import {
  buildPublishedPersonalContent,
  deriveAboutPageChapters,
} from "@/lib/personal/getPublishedPersonalContent";
import type {
  FutureDirection,
  PersonalIdentityNarrative,
  PersonalInterest,
  PersonalPhilosophy,
  PersonalPhotography,
  PersonalStatement,
  PersonalValue,
  RelatedExperienceRef,
  RelatedProjectRef,
  WorkingPrinciple,
} from "@/types/personal";

function makeSpecimenFrameSvg(
  width: number,
  height: number,
  bg: string,
  accent: string,
  label: string,
  sublabel: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${bg}"/>
    <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-width="2"/>
    <line x1="24" y1="24" x2="${width - 24}" y2="${height - 24}" stroke="${accent}" stroke-opacity="0.14" stroke-width="1.5"/>
    <circle cx="${Math.round(width * 0.72)}" cy="${Math.round(height * 0.34)}" r="${Math.round(Math.min(width, height) * 0.16)}" fill="none" stroke="#455CE9" stroke-opacity="0.55" stroke-width="2"/>
    <text x="48" y="84" fill="${accent}" font-family="system-ui, -apple-system, sans-serif" font-size="16" letter-spacing="3" opacity="0.72">DEV SPECIMEN — NON-AUTHENTIC PHOTO FIXTURE</text>
    <text x="48" y="${height - 86}" fill="${accent}" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="500">${label}</text>
    <text x="48" y="${height - 48}" fill="${accent}" font-family="system-ui, -apple-system, sans-serif" font-size="18" opacity="0.72">${sublabel} (${width}x${height})</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SPECIMEN_PROJECTS = new Map<string, RelatedProjectRef>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "Full-Stack",
      href: "/work/staffsphere",
    },
  ],
  [
    "relay",
    {
      id: "relay",
      slug: "relay",
      title: "Relay",
      category: "Digital Products",
      href: "/work/relay",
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
    },
  ],
]);

const SPECIMEN_EXPERIENCES = new Map<string, RelatedExperienceRef>();

const SPECIMEN_PHOTOS: readonly PersonalPhotography[] = [
  {
    id: "dev-photo-landscape-1",
    src: makeSpecimenFrameSvg(
      1280,
      840,
      "#E9EAEF",
      "#1C1D20",
      "Workspace Geometry Study",
      "Landscape 3:2 Specimen"
    ),
    alt: "Development specimen abstract geometric landscape study frame",
    width: 1280,
    height: 840,
    caption: "Development fixture — landscape architectural study frame.",
    category: "workspace",
    displayOrder: 1,
    locationLabel: "Specimen Studio",
    photographerCredit: "Dev Specimen",
    publicationApproval: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "dev-photo-portrait-2",
    src: makeSpecimenFrameSvg(
      840,
      1080,
      "#23252A",
      "#FFFFFF",
      "Editorial Frame Study",
      "Portrait 4:5 Specimen"
    ),
    alt: "Development specimen abstract geometric portrait study frame",
    width: 840,
    height: 1080,
    caption: "Development fixture — portrait offset grid frame.",
    category: "creative-process",
    displayOrder: 2,
    locationLabel: "Specimen Archive",
    photographerCredit: "Dev Specimen",
    publicationApproval: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "dev-photo-landscape-3",
    src: makeSpecimenFrameSvg(
      1200,
      780,
      "#F1F1F1",
      "#1C1D20",
      "Supporting Composition",
      "Landscape Secondary Specimen"
    ),
    alt: "Development specimen abstract secondary landscape frame",
    width: 1200,
    height: 780,
    caption: "Development fixture — supporting third asymmetric gallery slot.",
    category: "everyday",
    displayOrder: 3,
    photographerCredit: "Dev Specimen",
    publicationApproval: true,
    published: true,
    devSpecimen: true,
  },
  {
    id: "dev-photo-unapproved-hidden",
    src: makeSpecimenFrameSvg(
      800,
      600,
      "#1C1D20",
      "#FFFFFF",
      "Hidden Unapproved",
      "Must Not Render"
    ),
    alt: "Hidden unapproved development photo fixture",
    width: 800,
    height: 600,
    category: "everyday",
    displayOrder: 4,
    publicationApproval: false,
    published: true,
    devSpecimen: true,
    privacyNotes: "INTERNAL_PRIVACY_NOTE_MUST_NEVER_APPEAR",
  },
];

const SPECIMEN_PHILOSOPHY: PersonalPhilosophy = {
  id: "dev-philosophy-specimen",
  sectionLabel: "My Philosophy (Dev Specimen)",
  headline: "Technology with purpose. Craft with restraint.",
  supportingParagraphs: [
    "Development specimen copy verifying asymmetric typography, readable dark-surface contrast, and editorial negative space before owner-approved copy is supplied.",
    "Complex engineering systems should feel calm, direct, and dependable to the people relying on them every day.",
  ],
  highlightedStatement: {
    text: "Clarity is not the absence of sophistication — it is the discipline of removing everything that gets between intent and execution.",
    supportingNote:
      "Specimen scroll-driven emphasis band (WCAG-safe contrast at every scroll offset).",
    enableScrollEmphasis: true,
  },
  manifesto: [
    {
      id: "m1",
      statement: "Build systems that stay understandable under pressure.",
      displayOrder: 1,
      approvalStatus: "published",
      published: true,
    },
    {
      id: "m2",
      statement: "Treat interaction clarity as part of engineering.",
      displayOrder: 2,
      approvalStatus: "published",
      published: true,
    },
    {
      id: "m3",
      statement: "Keep learning without mistaking novelty for value.",
      displayOrder: 3,
      approvalStatus: "published",
      published: true,
    },
    {
      id: "m-draft",
      statement: "HIDDEN DRAFT MANIFESTO LINE MUST NOT RENDER",
      displayOrder: 4,
      approvalStatus: "draft",
      published: false,
    },
  ],
  engineeringPhilosophy: {
    id: "eng-pillar",
    eyebrow: "Engineering Philosophy",
    headline: "Maintainable systems over quick demos.",
    statement:
      "Specimen engineering block verifying multi-column typography, hairline discipline, and readable tag wrapping on dark Charcoal.",
    themes: ["Typed boundaries", "Accessible defaults", "Measurable performance", "Practical AI"],
    approvalStatus: "published",
    published: true,
  },
  creativePhilosophy: {
    id: "creative-pillar",
    eyebrow: "Creative Development",
    headline: "Motion that explains, never distracts.",
    statement:
      "Specimen creative pillar explaining how visual rhythm, typography scale, and deliberate transitions clarify hierarchy rather than ornamenting it.",
    themes: ["Editorial rhythm", "Purposeful motion", "Responsive typography"],
    approvalStatus: "published",
    published: true,
  },
  problemSolvingPhilosophy: {
    id: "solving-pillar",
    eyebrow: "Problem Solving",
    headline: "Understand the constraint before writing code.",
    statement:
      "Structured iterative engineering steps demonstrated cleanly without decorative clutter.",
    steps: [
      {
        id: "ps-1",
        title: "Clarify the actual bottleneck",
        description: "Separate symptom from root cause before choosing tools or abstractions.",
      },
      {
        id: "ps-2",
        title: "Ship verifiable slices",
        description: "Test assumptions against real browser behavior, edge cases, and data limits.",
      },
    ],
    approvalStatus: "published",
    published: true,
  },
  relatedProjectIds: ["staffsphere", "ai-voice-calling-agent"],
  displayOrder: 1,
  approvalStatus: "published",
  published: true,
  devSpecimen: true,
  reviewNote: "INTERNAL_REVIEW_NOTE_MUST_NEVER_LEAK",
};

const SPECIMEN_VALUES: readonly PersonalValue[] = [
  {
    id: "val-clarity",
    slug: "clarity",
    title: "Clarity",
    shortStatement: "Reduce friction until the right action feels obvious.",
    description:
      "Specimen expandable core value illustrating smooth GSAP height disclosure, keyboard accessibility, and batched ScrollTrigger refreshes.",
    practicalApplication:
      "Prefer explicit state transitions, predictable navigation, and clean data contracts over hidden magic.",
    relatedProjectIds: ["staffsphere"],
    displayOrder: 1,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "val-craft",
    slug: "craftsmanship",
    title: "Craftsmanship",
    shortStatement: "Sweat spacing, typography, error states, and responsiveness equally.",
    description:
      "Specimen second expandable row verifying single-open accordion toggle behavior, rapid repeated click recovery, and reduced-motion fallbacks.",
    practicalApplication:
      "Verify edge viewports (320px–2560px), keyboard focus rings, and empty states before calling work finished.",
    relatedProjectIds: ["relay"],
    displayOrder: 2,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "val-curiosity",
    slug: "curiosity",
    title: "Curiosity",
    shortStatement:
      "Static editorial value row — concise statement with zero unnecessary accordion.",
    displayOrder: 3,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "val-hidden-draft",
    slug: "hidden-draft-value",
    title: "HIDDEN DRAFT VALUE MUST NOT APPEAR",
    shortStatement: "Unapproved draft item.",
    displayOrder: 4,
    approvalStatus: "draft",
    published: false,
    devSpecimen: true,
  },
];

const SPECIMEN_PRINCIPLES: readonly WorkingPrinciple[] = [
  {
    id: "wp-1",
    title: "Think clearly",
    description:
      "Frame trade-offs explicitly before committing to architecture so implementations stay lean.",
    category: "engineering",
    practicalExample: "Specimen example linking principles to canonical project references.",
    relatedProjectIds: ["staffsphere"],
    displayOrder: 1,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "wp-2",
    title: "Build thoughtfully",
    description:
      "Compose reusable primitives with strong TypeScript contracts, clean semantics, and zero duplicate engines.",
    category: "design",
    displayOrder: 2,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "wp-3",
    title: "Keep improving",
    description:
      "Measure real performance, accessibility, and responsive layout behavior rather than guessing.",
    category: "delivery",
    displayOrder: 3,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
];

const SPECIMEN_BEYOND_HEADER: PersonalIdentityNarrative = {
  eyebrow: "Beyond Coding (Dev Specimen)",
  headline: "Perspective outside the terminal.",
  supportingCopy:
    "Development specimen demonstrating non-fabricated editorial interest rows, optional floating photo previews, and accessible marquee controls.",
  approvalStatus: "published",
  published: true,
  devSpecimen: true,
};

const SPECIMEN_INTERESTS: readonly PersonalInterest[] = [
  {
    id: "int-design-systems",
    slug: "editorial-design",
    title: "Editorial Systems",
    category: "design",
    shortDescription:
      "Studying grid proportions, Swiss typography, and physical print pacing applied to digital products.",
    imageId: "dev-photo-landscape-1",
    displayOrder: 1,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "int-visual-composition",
    slug: "visual-framing",
    title: "Visual Composition",
    category: "photography",
    shortDescription:
      "Specimen interest row with an attached approved fixture photo supporting desktop FloatingPreview and static mobile thumbnail.",
    imageId: "dev-photo-portrait-2",
    displayOrder: 2,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
  {
    id: "int-systems-reading",
    slug: "product-reading",
    title: "Product & Systems Thinking",
    category: "reading",
    shortDescription:
      "Text-only editorial interest row without fake arrows or unnecessary hover media.",
    displayOrder: 3,
    approvalStatus: "published",
    published: true,
    devSpecimen: true,
  },
];

const SPECIMEN_FUTURE: FutureDirection = {
  id: "dev-future-specimen",
  sectionLabel: "Looking Ahead (Dev Specimen)",
  headline: "Always building what comes next.",
  supportingParagraphs: [
    "Development specimen verifying the quiet Off-White (#F1F1F1) forward-looking composition, ambition grid, and seamless curved transition into the dark About conclusion.",
  ],
  ambitions: [
    {
      id: "amb-1",
      title: "Meaningful digital products",
      description:
        "Specimen ambition focused on dependable full-stack tools with real user utility.",
      displayOrder: 1,
      approvalStatus: "published",
      published: true,
      devSpecimen: true,
    },
    {
      id: "amb-2",
      title: "Applied intelligent systems",
      description: "Specimen ambition pairing practical AI automation with clear human control.",
      displayOrder: 2,
      approvalStatus: "published",
      published: true,
      devSpecimen: true,
    },
    {
      id: "amb-3",
      title: "High-craft web engineering",
      description: "Specimen ambition bridging architectural rigor and tactile interface quality.",
      displayOrder: 3,
      approvalStatus: "published",
      published: true,
      devSpecimen: true,
    },
  ],
  approvalStatus: "published",
  published: true,
  devSpecimen: true,
};

const SPECIMEN_STATEMENT: PersonalStatement = {
  id: "dev-statement-specimen",
  statement: "Stay curious. Build thoughtfully. Keep refining.",
  accentLine: "Specimen editorial signature statement — reusing Prompt 21 PersonalSignature.",
  showSignature: true,
  alignment: "left",
  approvalStatus: "published",
  published: true,
  devSpecimen: true,
};

export interface PersonalIdentityPlaygroundProps {
  view?: string;
  standalone?: boolean;
}

/**
 * Dev-Only Section 89 Personal Identity & About Conclusion Playground.
 * Strictly unreachable in production (`/design-system` returns HTTP 404).
 */
export function PersonalIdentityPlayground({
  view,
  standalone = false,
}: PersonalIdentityPlaygroundProps) {
  const [allowMultiAccordion, setAllowMultiAccordion] = useState(false);
  const [enableMarquee, setEnableMarquee] = useState(true);
  const [enableFloatingPreview, setEnableFloatingPreview] = useState(true);
  const [galleryMode, setGalleryMode] = useState<"asymmetric" | "single" | "broken">("asymmetric");

  const isReducedView = view === "reduced";
  const isEmptyView = view === "empty";

  const specimenData = useMemo(
    () =>
      buildPublishedPersonalContent({
        philosophy: isEmptyView ? null : SPECIMEN_PHILOSOPHY,
        values: isEmptyView ? [] : SPECIMEN_VALUES,
        workingPrinciples: isEmptyView ? [] : SPECIMEN_PRINCIPLES,
        beyondCodingHeader: isEmptyView ? null : SPECIMEN_BEYOND_HEADER,
        interests: isEmptyView ? [] : SPECIMEN_INTERESTS,
        photography: isEmptyView ? [] : SPECIMEN_PHOTOS,
        futureDirection: isEmptyView ? null : SPECIMEN_FUTURE,
        signatureStatement: isEmptyView ? null : SPECIMEN_STATEMENT,
        projectMap: SPECIMEN_PROJECTS,
        experienceMap: SPECIMEN_EXPERIENCES,
        allowDevSpecimens: true,
        availabilityOverride: isEmptyView
          ? { status: "hidden" }
          : {
              status: "open-collaboration",
              label: "Specimen status: Open to thoughtful collaborations",
            },
      }),
    [isEmptyView]
  );

  const galleryPhotos = useMemo(() => {
    if (isEmptyView) return [];
    if (galleryMode === "single") return specimenData.photography.slice(0, 1);
    if (galleryMode === "broken") {
      return [
        {
          id: "dev-broken-photo",
          src: "/images/nonexistent-dev-specimen-404.webp",
          alt: "Broken image specimen verifying graceful fallback UI",
          width: 1200,
          height: 800,
          caption: "Broken image asset fallback verification.",
          category: "workspace" as const,
          objectFit: "cover" as const,
          objectPosition: "50% 50%",
          devSpecimen: true,
        },
      ];
    }
    return specimenData.photography;
  }, [galleryMode, isEmptyView, specimenData.photography]);

  const chapters = useMemo(
    () =>
      deriveAboutPageChapters({
        hasIntroduction: false,
        hasBiography: false,
        hasPhilosophy: Boolean(specimenData.philosophy),
        hasValues: specimenData.values.length > 0 || specimenData.workingPrinciples.length > 0,
        hasExperience: false,
        hasEducation: false,
        hasCredentials: false,
        hasRecognition: false,
        hasBeyondCoding:
          Boolean(specimenData.beyondCodingHeader) || specimenData.interests.length > 0,
        hasFuture: Boolean(specimenData.futureDirection),
        hasConclusion: true,
      }),
    [specimenData]
  );

  const HeadingTag = standalone ? "h1" : "h2";

  return (
    <section
      id="personal-identity-playground"
      aria-labelledby="pi-playground-heading"
      data-personal-identity-playground=""
      className="overflow-x-clip border-t border-[var(--color-border-light)] bg-[var(--color-white)] text-[var(--color-charcoal)]"
    >
      <div className="about-container py-16">
        <p className="pi-eyebrow">Prompt 25 — Section 89 Development Specimen</p>
        <HeadingTag id="pi-playground-heading" className="pi-section-heading mt-3">
          Personal Identity &amp; About Conclusion Playground
        </HeadingTag>
        <p className="pi-section-supporting">
          Non-authentic development fixtures verifying all 30 Prompt 25 items (philosophy,
          manifesto, scroll emphasis, interactive &amp; static core values, 3-column working
          principles, Beyond Coding, floating previews, marquee, single/asymmetric/broken lifestyle
          gallery + shared lightbox, future direction, signature statement, curved dark conclusion,
          magnetic CTA, chapter bar, reduced motion &amp; missing-content fallbacks).
        </p>

        {!isEmptyView ? (
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setAllowMultiAccordion((v) => !v)}
              aria-pressed={allowMultiAccordion}
              className="type-body-sm min-h-11 cursor-pointer rounded-full border border-[var(--color-border-light)] px-4 py-2 hover:border-[var(--color-electric-blue)]"
            >
              Accordion mode: {allowMultiAccordion ? "Multi-expand" : "Single-expand"}
            </button>
            <button
              type="button"
              onClick={() => setEnableFloatingPreview((v) => !v)}
              aria-pressed={enableFloatingPreview}
              className="type-body-sm min-h-11 cursor-pointer rounded-full border border-[var(--color-border-light)] px-4 py-2 hover:border-[var(--color-electric-blue)]"
            >
              Floating preview: {enableFloatingPreview ? "On" : "Off"}
            </button>
            <button
              type="button"
              onClick={() => setEnableMarquee((v) => !v)}
              aria-pressed={enableMarquee}
              className="type-body-sm min-h-11 cursor-pointer rounded-full border border-[var(--color-border-light)] px-4 py-2 hover:border-[var(--color-electric-blue)]"
            >
              Interests marquee: {enableMarquee ? "On" : "Off"}
            </button>
            <button
              type="button"
              onClick={() =>
                setGalleryMode((m) =>
                  m === "asymmetric" ? "single" : m === "single" ? "broken" : "asymmetric"
                )
              }
              className="type-body-sm min-h-11 cursor-pointer rounded-full border border-[var(--color-border-light)] px-4 py-2 hover:border-[var(--color-electric-blue)]"
            >
              Gallery mode: {galleryMode}
            </button>
          </div>
        ) : (
          <div className="mt-6 border border-dashed border-[var(--color-border-light)] p-6">
            <p className="type-body-md font-medium">
              Missing-content fallback state (`view=empty`)
            </p>
            <p className="type-body-sm mt-1 text-[var(--color-muted-dark-text)]">
              All content-dependent sections cleanly return null with zero empty shells; only the
              structural dark About Conclusion remains rendered below.
            </p>
          </div>
        )}
      </div>

      <AboutPageCoordinator chapters={chapters} disableMotion={isReducedView}>
        <PersonalPhilosophySection
          philosophy={specimenData.philosophy}
          sectionId={standalone ? "philosophy" : "ds-philosophy"}
          headingAs={standalone ? "h2" : "h3"}
          disableMotion={isReducedView}
          disableTransition
        />

        <CoreValuesSection
          values={specimenData.values}
          workingPrinciples={specimenData.workingPrinciples}
          sectionId={standalone ? "values" : "ds-values"}
          headingAs={standalone ? "h2" : "h3"}
          allowMultipleExpanded={allowMultiAccordion}
          disableMotion={isReducedView}
          disableTransition
        />

        <BeyondCodingSection
          header={specimenData.beyondCodingHeader}
          interests={specimenData.interests}
          sectionId={standalone ? "beyond-coding" : "ds-beyond-coding"}
          headingAs={standalone ? "h2" : "h3"}
          floatingPreviewEnabled={enableFloatingPreview}
          marqueeEnabled={enableMarquee}
          disableMotion={isReducedView}
          disableTransition
        />

        <LifestyleGallery
          photos={galleryPhotos}
          sectionId={standalone ? "lifestyle" : "ds-lifestyle"}
          headingAs={standalone ? "h2" : "h3"}
          supportingStatement="Specimen gallery demonstrating asymmetric 12-column composition, single-photo fallback, natural aspect ratios, MediaReveal, ParallaxMedia, captions, and shared ProjectLightbox viewer."
          disableMotion={isReducedView}
        />

        <FutureDirectionSection
          futureDirection={specimenData.futureDirection}
          sectionId={standalone ? "future" : "ds-future"}
          headingAs={standalone ? "h2" : "h3"}
          disableMotion={isReducedView}
        />

        <SignatureStatement
          statement={specimenData.signatureStatement}
          sectionId={standalone ? "signature-statement" : "ds-signature-statement"}
          disableMotion={isReducedView}
        />

        <AboutConclusion
          conclusion={specimenData.conclusion}
          sectionId={standalone ? "connect" : "ds-connect"}
          headingAs={standalone ? "h2" : "h3"}
          disableMotion={isReducedView}
          disableTransition
        />
      </AboutPageCoordinator>
    </section>
  );
}
