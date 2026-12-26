"use client";

import { useState } from "react";
import { HomeIntroduction } from "@/components/home";
import { Container, Section, Stack } from "@/components/layout";
import { CircularMagneticButton, SectionHeading } from "@/components/shared";
import { Button, Eyebrow } from "@/components/ui";
import { homepageIntroductionConfig } from "@/config/homepage";

/**
 * Development-only Section 32 playground for Prompt 14 (Editorial Personal Introduction).
 * Renders the actual production `HomeIntroduction` and `CircularMagneticButton` components
 * with replay, optional label, reduced-motion, and mobile-width comparison controls.
 */
export function IntroductionPlayground() {
  const [replayKey, setReplayKey] = useState(0);
  const [showSectionLabel, setShowSectionLabel] = useState(
    homepageIntroductionConfig.showSectionLabel
  );
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);

  return (
    <Section
      surface="off-white"
      spacing="lg"
      id="introduction-playground"
      aria-labelledby="ds-introduction-playground"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-introduction-playground"
            index="32"
            eyebrow="Prompt 14 · Editorial Introduction"
            title="Personal Introduction & Circular Magnetic CTA"
            description="Production HomeIntroduction component with responsive GSAP SplitText masked line reveals, coordinated supporting copy entrance, Dennis-inspired curved circular Electric Blue fill, magnetic pull, and scroll-scrubbed button parallax."
          />

          {/* Interactive Playground Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="charcoal"
              size="sm"
              onClick={() => setReplayKey((current) => current + 1)}
            >
              Replay Masked Reveal ({replayKey})
            </Button>

            <Button
              variant="outline"
              size="sm"
              aria-pressed={showSectionLabel}
              onClick={() => setShowSectionLabel((prev) => !prev)}
            >
              Section Label: {showSectionLabel ? "Shown" : "Omitted (Default)"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              aria-pressed={simulateReducedMotion}
              onClick={() => setSimulateReducedMotion((prev) => !prev)}
            >
              Motion Mode: {simulateReducedMotion ? "Reduced (Static)" : "Live Motion"}
            </Button>
          </div>

          {/* 1. Full Production Section Composition */}
          <div className="overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-off-white)] px-5 py-3">
              <Eyebrow>Live Production HomeIntroduction (Pure White #FFFFFF)</Eyebrow>
              <span className="type-caption text-[var(--color-muted-dark-text)]">
                Scroll to observe button parallax · Hover CTA for magnetic + curved blue fill
              </span>
            </div>

            <HomeIntroduction
              id="ds-intro-live"
              headingAs="h3"
              showSectionLabel={showSectionLabel}
              disableMotion={simulateReducedMotion}
              playImmediately={replayKey > 0}
              replayKey={replayKey}
            />
          </div>

          {/* 2. Circular Magnetic Button Variants & Reduced-Motion Comparison */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-8">
              <Eyebrow>Circular Magnetic CTA — Interactive States</Eyebrow>
              <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                Four isolated transform layers (parallax · magnetic · curved dome fill · inner text
                offset). Tab to verify visible focus ring and keyboard activation.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-8">
                <CircularMagneticButton
                  href="/about"
                  ariaLabel="About me — interactive charcoal button"
                  size="about"
                  variant="charcoal"
                  disableMotion={simulateReducedMotion}
                >
                  About me
                </CircularMagneticButton>

                <CircularMagneticButton
                  href="/work"
                  ariaLabel="More work — secondary electric blue button"
                  size="md"
                  variant="blue"
                  disableMotion={simulateReducedMotion}
                >
                  More work
                </CircularMagneticButton>
              </div>
            </div>

            <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-8">
              <Eyebrow>Reduced-Motion Fallback &amp; Mobile Composition</Eyebrow>
              <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                With reduced motion enabled, SplitText leaves semantic text untouched, parallax and
                magnetic transforms disable, and curved fill switches cleanly to a solid colour
                hover state.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--color-border-subtle)] pt-6">
                <div className="max-w-[26ch]">
                  <p className="type-body-sm text-[var(--color-charcoal)]">
                    Static reduced-motion preview (zero movement, preserved hover contrast):
                  </p>
                </div>

                <CircularMagneticButton
                  href="/about"
                  ariaLabel="About me — reduced motion preview"
                  size="md"
                  variant="charcoal"
                  disableMotion
                >
                  About me
                </CircularMagneticButton>
              </div>
            </div>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
