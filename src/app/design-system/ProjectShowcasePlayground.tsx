"use client";

import { useState } from "react";
import { FeaturedProjectGallery, MoreWorkButton, SelectedWork } from "@/components/home";
import { Container, Section, Stack } from "@/components/layout";
import { SectionHeading } from "@/components/shared";
import { Button, Eyebrow } from "@/components/ui";
import { homepageSelectedWorkConfig } from "@/config/homepage";
import { getPublishedProjectCount, getSelectedWorkProjects } from "@/config/projects";
import { toProjectListing } from "@/lib/projects/projectListing";

/**
 * Development-only Section 33 playground for Prompt 15 (Selected Work & Floating Project Previews).
 * Demonstrates all 13 verification states using the actual production SelectedWork,
 * ProjectPreviewProvider, FeaturedProjectGallery, ProjectThumbnail, and MoreWorkButton components.
 */
export function ProjectShowcasePlayground() {
  const [replayKey, setReplayKey] = useState(0);
  const [forceGalleryLayout, setForceGalleryLayout] = useState(false);
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);
  const [simulateMissingImage, setSimulateMissingImage] = useState(false);

  const featuredProjects = getSelectedWorkProjects(
    homepageSelectedWorkConfig.featuredProjectIds,
    homepageSelectedWorkConfig.maxFeaturedProjects
  ).map(toProjectListing);
  const totalPublishedCount = getPublishedProjectCount();

  return (
    <Section
      surface="off-white"
      spacing="lg"
      id="project-showcase-playground"
      aria-labelledby="ds-project-showcase-playground"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-project-showcase-playground"
            index="33"
            eyebrow="Prompt 15 · Selected Work & Floating Previews"
            title="Editorial Project Showcase & Cursor Preview"
            description="Production SelectedWork rows with single shared portal FloatingPreview, vertical reel transitions, rapid hover recovery, circular Electric Blue View cursor, magnetic More work pill CTA, mobile editorial gallery, reduced-motion static fallback, and broken-image error recovery."
          />

          {/* Interactive Playground Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="charcoal"
              size="sm"
              onClick={() => setReplayKey((current) => current + 1)}
            >
              Replay Row Reveal ({replayKey})
            </Button>

            <Button
              variant="outline"
              size="sm"
              aria-pressed={forceGalleryLayout}
              onClick={() => setForceGalleryLayout((prev) => !prev)}
            >
              Layout: {forceGalleryLayout ? "Gallery (Mobile/Tablet)" : "Auto (Desktop Rows)"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              aria-pressed={simulateReducedMotion}
              onClick={() => setSimulateReducedMotion((prev) => !prev)}
            >
              Motion Mode: {simulateReducedMotion ? "Reduced (Static)" : "Live Motion"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              aria-pressed={simulateMissingImage}
              onClick={() => setSimulateMissingImage((prev) => !prev)}
            >
              Missing Image Fallback: {simulateMissingImage ? "Forced Error Active" : "Normal"}
            </Button>
          </div>

          {/* 1. Production SelectedWork Interactive Specimen */}
          <div className="overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-off-white)] px-5 py-3">
              <Eyebrow>Live Production SelectedWork (Pure White #FFFFFF)</Eyebrow>
              <span className="type-caption text-[var(--color-muted-dark-text)]">
                Hover rows for weighted portal preview + vertical image reel + View cursor
              </span>
            </div>

            <SelectedWork
              projects={featuredProjects}
              totalPublishedCount={totalPublishedCount}
              id="ds-selected-work-live"
              headingAs="h3"
              forceGalleryLayout={forceGalleryLayout}
              disableMotion={simulateReducedMotion}
              playImmediately={replayKey > 0}
              replayKey={replayKey}
              firstItemOverrideSrc={
                simulateMissingImage ? "/images/projects/nonexistent-fallback-test.webp" : undefined
              }
            />
          </div>

          {/* 2. Standalone Gallery, Missing Image Recovery & More Work CTA Comparison */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-8">
              <Eyebrow>Mobile / Reduced-Motion Gallery &amp; Missing Image Fallback</Eyebrow>
              <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                First item below explicitly tests broken-image recovery (`onError` → honest matte
                editorial placeholder with zero broken icon or fake UI).
              </p>

              <div className="mt-8">
                <FeaturedProjectGallery
                  projects={featuredProjects.slice(0, 2)}
                  firstItemOverrideSrc="/images/projects/missing-asset-demo.webp"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between border border-[var(--color-border)] bg-[var(--color-white)] p-8">
              <div>
                <Eyebrow>More Work Pill CTA — Live vs Reduced Motion</Eyebrow>
                <p className="type-body-sm mt-2 text-[var(--color-muted-dark-text)]">
                  Dynamic count calculated from published catalog (`6`). Left uses GSAP magnetic +
                  curved blue fill; right demonstrates solid Electric Blue reduced-motion fallback.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <MoreWorkButton projectCount={totalPublishedCount} />
                <MoreWorkButton projectCount={totalPublishedCount} disableMotion />
              </div>

              <p className="type-caption mt-8 border-t border-[var(--color-border-subtle)] pt-4 text-[var(--color-muted-dark-text)]">
                Keyboard focus (`Tab`) preserves native link activation and visible 2px Electric
                Blue outline across every project row and CTA.
              </p>
            </div>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
