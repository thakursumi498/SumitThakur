"use client";

import { useState } from "react";
import {
  AboutGlobeBadge,
  AboutHero,
  AboutPage,
  AboutPortrait,
  AboutResumeAction,
  PersonalIdentityDetails,
  PersonalSignature,
  PersonalWordmark,
} from "@/components/about";
import { Container, Section } from "@/components/layout";
import { SectionHeading } from "@/components/shared";
import { Button } from "@/components/ui";
import { aboutConfig } from "@/config/about";
import { getPublicIdentityDetails, personalProfile } from "@/config/profile";
import type { AboutActionConfig, PortraitAsset, SignatureAsset } from "@/types/profile";

/**
 * Clearly labeled non-photographic geometric specimen (4:5 aspect ratio, 1200×1500)
 * strictly for testing portrait framing, MediaReveal, overscan-safe ParallaxMedia,
 * and subtle fine-pointer depth inside `/design-system`. Never rendered on public `/about`.
 */
const DEV_PORTRAIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
  <rect width="1200" height="1500" fill="#e6e7ea"/>
  <path d="M0 300H1200M0 750H1200M0 1200H1200M300 0V1500M600 0V1500M900 0V1500" fill="none" stroke="#c3c6cd" stroke-width="2"/>
  <rect x="180" y="210" width="840" height="1080" fill="#1c1d20"/>
  <circle cx="600" cy="560" r="150" fill="#455ce9"/>
  <path d="M350 1070C350 885 462 770 600 770C738 770 850 885 850 1070" fill="none" stroke="#ffffff" stroke-width="5"/>
  <line x1="240" y1="280" x2="960" y2="280" stroke="#38393c" stroke-width="2"/>
  <text x="240" y="256" fill="#b5b7ba" font-size="21" font-family="sans-serif" letter-spacing="3.5">DEVELOPMENT PORTRAIT SPECIMEN · 4:5</text>
  <text x="600" y="1220" text-anchor="middle" fill="#ffffff" font-size="18.5" font-family="sans-serif" letter-spacing="2">GEOMETRIC MOTION FIXTURE — NOT A REAL PHOTOGRAPH</text>
</svg>`;

const DEV_PORTRAIT_SPECIMEN: PortraitAsset = {
  src: `data:image/svg+xml;utf8,${encodeURIComponent(DEV_PORTRAIT_SVG)}`,
  alt: "Development portrait geometry specimen demonstrating 4:5 editorial framing, clip reveal, and scroll parallax.",
  width: 1200,
  height: 1500,
  aspectRatio: "4:5",
  objectPosition: "50% 24%",
  treatment: "natural",
  caption: "Development 4:5 geometric portrait fixture (never published publicly)",
  location: "Development Fixture",
  year: "Specimen",
  approvedForPublication: true,
  isLcpCandidate: false,
};

/**
 * Clearly labeled abstract vector stroke fixture demonstrating authentic SVG
 * stroke-dasharray / stroke-dashoffset GSAP drawing mechanics — explicitly NOT
 * Sumit Thakur's real handwritten signature.
 */
const DEV_SIGNATURE_STROKE_FIXTURE: SignatureAsset = {
  alt: "Development vector stroke fixture demonstrating SVG stroke-dashoffset drawing animation.",
  width: 220,
  height: 64,
  assetType: "stroke-svg",
  viewBox: "0 0 220 64",
  strokeWidth: 2.3,
  strokePaths: [
    "M 14 44 C 22 18, 42 12, 46 28 C 49 42, 32 50, 24 44 C 38 40, 56 32, 68 24",
    "M 66 44 C 74 26, 86 24, 92 38 C 98 28, 112 24, 118 40 C 126 32, 138 24, 148 38 C 160 32, 178 26, 204 28",
    "M 28 54 C 76 49, 136 47, 198 50",
  ],
  approvedForPublication: true,
};

const VERIFIED_IDENTITY_DETAILS = getPublicIdentityDetails(personalProfile);

const RESUME_ACTION_VARIANTS: Record<"work" | "resume-route" | "resume-pdf", AboutActionConfig> = {
  work: aboutConfig.actions.fallbackAction,
  "resume-route": {
    label: "View resume",
    href: "/resume",
    transitionTitle: "Resume",
  },
  "resume-pdf": {
    label: "Download resume (Fixture Preview)",
    href: "#about-playground",
    ariaLabel: "Development specimen previewing downloadable resume button styling",
  },
};

const LONG_HEADLINE_STRESS =
  "Engineering resilient full-stack platforms, intelligent automation workflows, and refined creative web interfaces.";

const LONG_INTRO_STRESS =
  "I’m Sumit Thakur — a software engineer, full-stack developer, AI & automation developer, and SaaS product builder based in Delhi NCR, focused on turning complex technical systems into clear, responsive, enduring digital products.";

export function AboutPlayground() {
  const [replayKey, setReplayKey] = useState(0);
  const [signatureReplayKey, setSignatureReplayKey] = useState(0);
  const [portraitReplayKey, setPortraitReplayKey] = useState(0);
  const [reducedPreview, setReducedPreview] = useState(false);
  const [showEyebrow, setShowEyebrow] = useState(false);
  const [stressCopy, setStressCopy] = useState(false);
  const [globePaused, setGlobePaused] = useState(false);
  const [globeDirection, setGlobeDirection] = useState<"clockwise" | "counter-clockwise">(
    "clockwise"
  );
  const [portraitMode, setPortraitMode] = useState<"specimen" | "text-led" | "dev-placeholder">(
    "specimen"
  );
  const [signatureMode, setSignatureMode] = useState<"stroke-fixture" | "wordmark" | "omit">(
    "stroke-fixture"
  );
  const [actionVariant, setActionVariant] = useState<"work" | "resume-route" | "resume-pdf">(
    "work"
  );

  const activeHeadline = stressCopy ? LONG_HEADLINE_STRESS : aboutConfig.headline.text;
  const activeLead = stressCopy ? LONG_INTRO_STRESS : aboutConfig.introduction.lead;
  const activePortrait = portraitMode === "specimen" ? DEV_PORTRAIT_SPECIMEN : null;
  const activeSignature = signatureMode === "stroke-fixture" ? DEV_SIGNATURE_STROKE_FIXTURE : null;
  const activeSignatureFallback = signatureMode === "omit" ? "omit" : "wordmark";

  return (
    <Section id="about-playground" surface="light" spacing="lg" aria-labelledby="ds-about-title">
      <Container>
        <SectionHeading
          id="ds-about-title"
          index="39"
          eyebrow="Prompt 21 — Development Specimen"
          title="About Page & Personal Branding System"
          description="Verifies all 16 About page deliverables: oversized editorial hero, animated hairline divider, reused 3D wireframe globe badge, asymmetrical portrait reveal & overscan-safe parallax, personal introduction, stroke-SVG signature fixture, DM Sans wordmark fallback, verified identity details, resume/work actions, missing-asset fallbacks, 390px mobile frame, and live reduced-motion mode."
        />

        {/* Interactive Specimen Control Bar */}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-[var(--color-border)] py-5">
          <Button
            variant="charcoal"
            size="sm"
            onClick={() => {
              setReplayKey((k) => k + 1);
              setPortraitReplayKey((k) => k + 1);
              setSignatureReplayKey((k) => k + 1);
            }}
          >
            Replay Hero &amp; Section Entrance
          </Button>

          <Button
            variant={reducedPreview ? "blue" : "outline"}
            size="sm"
            aria-pressed={reducedPreview}
            onClick={() => setReducedPreview((v) => !v)}
          >
            Reduced Motion: {reducedPreview ? "On" : "Off"}
          </Button>

          <Button
            variant={showEyebrow ? "blue" : "outline"}
            size="sm"
            aria-pressed={showEyebrow}
            onClick={() => setShowEyebrow((v) => !v)}
          >
            Hero Eyebrow: {showEyebrow ? "Shown" : "Hidden"}
          </Button>

          <Button
            variant={stressCopy ? "blue" : "outline"}
            size="sm"
            aria-pressed={stressCopy}
            onClick={() => setStressCopy((v) => !v)}
          >
            Long Copy Stress: {stressCopy ? "On" : "Off"}
          </Button>

          <Button
            variant={portraitMode === "specimen" ? "charcoal" : "outline"}
            size="sm"
            aria-pressed={portraitMode === "specimen"}
            onClick={() => setPortraitMode("specimen")}
          >
            Portrait: Fixture (35/65)
          </Button>

          <Button
            variant={portraitMode === "text-led" ? "charcoal" : "outline"}
            size="sm"
            aria-pressed={portraitMode === "text-led"}
            onClick={() => setPortraitMode("text-led")}
          >
            Missing Portrait: Prod Text-Led
          </Button>

          <Button
            variant={portraitMode === "dev-placeholder" ? "charcoal" : "outline"}
            size="sm"
            aria-pressed={portraitMode === "dev-placeholder"}
            onClick={() => setPortraitMode("dev-placeholder")}
          >
            Missing Portrait: Dev Placeholder
          </Button>

          <Button
            variant={signatureMode === "stroke-fixture" ? "charcoal" : "outline"}
            size="sm"
            aria-pressed={signatureMode === "stroke-fixture"}
            onClick={() => {
              setSignatureMode("stroke-fixture");
              setSignatureReplayKey((k) => k + 1);
            }}
          >
            Signature: Stroke Fixture
          </Button>

          <Button
            variant={signatureMode === "wordmark" ? "charcoal" : "outline"}
            size="sm"
            aria-pressed={signatureMode === "wordmark"}
            onClick={() => setSignatureMode("wordmark")}
          >
            Signature: Wordmark Fallback
          </Button>

          <Button
            variant={signatureMode === "omit" ? "charcoal" : "outline"}
            size="sm"
            aria-pressed={signatureMode === "omit"}
            onClick={() => setSignatureMode("omit")}
          >
            Signature: Omitted
          </Button>
        </div>

        {/* 1. Full Desktop Editorial Composition Preview */}
        <div className="mt-10 overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-off-white)] px-5 py-3">
            <span className="type-meta text-[var(--color-charcoal)] uppercase">
              Full Desktop About Composition · Mode: {portraitMode} · Signature: {signatureMode}
            </span>
            <span className="type-caption text-[var(--color-muted-dark-text)]">
              Development fixture imagery &amp; strokes are strictly excluded from public /about
            </span>
          </div>

          <AboutPage
            key={`desktop-${activeHeadline}-${portraitMode}`}
            headline={activeHeadline}
            eyebrow={showEyebrow ? "ABOUT ME" : null}
            headingAs="h3"
            introLead={activeLead}
            portrait={activePortrait}
            signatureAsset={activeSignature}
            signatureFallbackMode={activeSignatureFallback}
            actionOverride={RESUME_ACTION_VARIANTS[actionVariant]}
            showDevPortraitPlaceholder={portraitMode === "dev-placeholder"}
            showClosingTransition={false}
            disableMotion={reducedPreview}
            disableTransition
            playImmediately
            replayKey={replayKey}
            className="[&_.about-hero]:pt-16"
          />
        </div>

        {/* 2. Isolated Building Blocks: Globe Badge, Signature/Wordmark, Identity Details & Actions */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Globe Badge Card */}
          <div className="flex flex-col justify-between gap-6 border border-[var(--color-border)] bg-[var(--color-white)] p-6 lg:col-span-4">
            <div>
              <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
                04 · Reused 3D Wireframe Globe Badge
              </p>
              <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                Single GSAP ticker instance inside Electric Blue <code>#455CE9</code> sphere.
                Decorative only (<code>aria-hidden=&quot;true&quot;</code>).
              </p>
            </div>

            <div className="flex items-center justify-center py-4">
              <AboutGlobeBadge
                inline
                animated={!reducedPreview}
                paused={globePaused}
                rotationDirection={globeDirection}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-pressed={globePaused}
                onClick={() => setGlobePaused((p) => !p)}
              >
                {globePaused ? "Resume Globe" : "Pause Globe"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setGlobeDirection((d) => (d === "clockwise" ? "counter-clockwise" : "clockwise"))
                }
              >
                Dir: {globeDirection === "clockwise" ? "CW" : "CCW"}
              </Button>
            </div>
          </div>

          {/* Signature & Wordmark Card */}
          <div className="flex flex-col justify-between gap-6 border border-[var(--color-border)] bg-[var(--color-white)] p-6 lg:col-span-4">
            <div>
              <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
                10–11 · Signature Draw &amp; Wordmark Fallback
              </p>
              <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                Stroke-SVG path fixture (not real handwriting) vs DM Sans typographic wordmark.
              </p>
            </div>

            <div className="space-y-6 py-2">
              <div>
                <p className="type-caption text-[var(--color-muted-dark-text)]">
                  Stroke-SVG Fixture (GSAP stroke-dashoffset)
                </p>
                <PersonalSignature
                  asset={DEV_SIGNATURE_STROKE_FIXTURE}
                  decorative={false}
                  disableMotion={reducedPreview}
                  playImmediately
                  replayKey={signatureReplayKey}
                  className="mt-2"
                />
              </div>

              <div className="border-t border-[var(--color-border)] pt-4">
                <p className="type-caption text-[var(--color-muted-dark-text)]">
                  Typographic Wordmark Fallback (DM Sans)
                </p>
                <div className="mt-3">
                  <PersonalWordmark decorative={false} />
                </div>
              </div>
            </div>

            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSignatureReplayKey((k) => k + 1)}
              >
                Replay Stroke Draw
              </Button>
            </div>
          </div>

          {/* Identity Details & Resume/Work Action Card */}
          <div className="flex flex-col justify-between gap-6 border border-[var(--color-border)] bg-[var(--color-white)] p-6 lg:col-span-4">
            <div>
              <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
                12–13 · Verified Identity Details &amp; Actions
              </p>
              <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                Public metadata derived strictly from <code>siteConfig</code>. Resume action states
                selectable below.
              </p>
            </div>

            <PersonalIdentityDetails items={VERIFIED_IDENTITY_DETAILS} />

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(["work", "resume-route", "resume-pdf"] as const).map((variant) => (
                  <Button
                    key={variant}
                    variant={actionVariant === variant ? "charcoal" : "outline"}
                    size="sm"
                    aria-pressed={actionVariant === variant}
                    onClick={() => setActionVariant(variant)}
                  >
                    {variant === "work"
                      ? "Work Fallback"
                      : variant === "resume-route"
                        ? "/resume"
                        : "PDF Fixture"}
                  </Button>
                ))}
              </div>

              <AboutResumeAction
                actionOverride={RESUME_ACTION_VARIANTS[actionVariant]}
                disableMotion={reducedPreview}
                disableTransition
                className="mt-2"
              />
            </div>
          </div>
        </div>

        {/* 3. Portrait Reveal & Parallax Lab + Simulated 390px Mobile Frame */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Portrait Reveal + Overscan-Safe Parallax + Broken Fallback */}
          <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
                  07–08 · Portrait Clip Reveal &amp; Overscan Parallax
                </p>
                <p className="type-caption mt-1 text-[var(--color-muted-dark-text)]">
                  4 isolated transform wrappers: Layout → RevealMask → Parallax → PointerParallax
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPortraitReplayKey((k) => k + 1)}
              >
                Replay Portrait Reveal
              </Button>
            </div>

            <div className="mt-6 max-w-md">
              <AboutPortrait
                portrait={DEV_PORTRAIT_SPECIMEN}
                disableMotion={reducedPreview}
                revealTrigger="immediate"
                replayKey={portraitReplayKey}
              />
            </div>
          </div>

          {/* Simulated 390px Mobile Frame (Sections 2 & 6 of Playground) */}
          <div className="border border-[var(--color-border)] bg-[var(--color-off-white)] p-6 lg:col-span-6">
            <p className="type-meta text-[var(--color-muted-dark-text)] uppercase">
              02 &amp; 06 · Simulated 390px Mobile Composition Frame
            </p>
            <p className="type-caption mt-1 text-[var(--color-muted-dark-text)]">
              Verifies fluid mobile headline scale, 88px globe badge clearance, and stacked portrait
              + intro flow.
            </p>

            <div className="mt-6 flex justify-center">
              <div
                data-preview-mobile="true"
                className="w-full max-w-[390px] overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)]"
              >
                <AboutHero
                  key={`mobile-${activeHeadline}`}
                  headingAs="h3"
                  headline={activeHeadline}
                  eyebrow={showEyebrow ? "ABOUT ME" : null}
                  disableMotion={reducedPreview}
                  disableScrollParallax
                  replayKey={replayKey}
                />
                <div className="space-y-6 px-5 pt-2 pb-8">
                  <p className="type-body-sm text-[var(--color-charcoal)]">{activeLead}</p>
                  <AboutPortrait
                    portrait={DEV_PORTRAIT_SPECIMEN}
                    disableMotion={reducedPreview}
                    disableParallax
                    disablePointerTilt
                    revealTrigger="immediate"
                    replayKey={portraitReplayKey}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
