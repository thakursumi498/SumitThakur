"use client";

import { useState } from "react";
import { Container, Section, Stack } from "@/components/layout";
import { SectionHeading } from "@/components/shared";
import { Button, Eyebrow } from "@/components/ui";
import { WorkEmptyState, WorkPage } from "@/components/work";
import { getPublishedProjects } from "@/lib/projects";

/**
 * Development-only Section 34 playground for Prompt 16 (Dedicated Work Archive Page).
 * Renders the actual production `WorkPage` and `WorkEmptyState` components with
 * URL sync & view storage disabled so playground interactions stay cleanly isolated.
 */
export function WorkArchivePlayground() {
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);
  const [showEmptyDemo, setShowEmptyDemo] = useState(false);

  const allProjects = getPublishedProjects();

  return (
    <Section
      surface="off-white"
      spacing="lg"
      id="work-archive-playground"
      aria-labelledby="ds-work-archive-playground"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-work-archive-playground"
            index="34"
            eyebrow="Prompt 16 · Dedicated Work Archive"
            title="Work Page Filters, GSAP Flip & List/Grid Switcher"
            description="Production WorkPage archive with dynamic overlapping category counts, circular List/Grid view switcher, GSAP Flip layout transitions, rapid interaction recovery, floating list previews, grid View cursor, empty filter state, and reduced-motion fallbacks."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              aria-pressed={simulateReducedMotion}
              onClick={() => setSimulateReducedMotion((prev) => !prev)}
            >
              Motion Mode: {simulateReducedMotion ? "Reduced (Static)" : "Live Flip Motion"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              aria-pressed={showEmptyDemo}
              onClick={() => setShowEmptyDemo((prev) => !prev)}
            >
              Empty Filter State Demo: {showEmptyDemo ? "Active" : "Hidden"}
            </Button>
          </div>

          <div className="overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-off-white)] px-5 py-3">
              <Eyebrow>Live Production WorkPage Specimen (Isolated from URL / Storage)</Eyebrow>
              <span className="type-caption text-[var(--color-muted-dark-text)]">
                Switch categories rapidly &amp; toggle List ↔ Grid to test GSAP Flip recovery
              </span>
            </div>

            {showEmptyDemo ? (
              <div className="px-6 py-8 md:px-12">
                <WorkEmptyState
                  categoryLabel="Experiments"
                  disableMotion={simulateReducedMotion}
                  onReset={() => setShowEmptyDemo(false)}
                />
              </div>
            ) : (
              <WorkPage
                projects={allProjects}
                headingAs="h3"
                sectionId="ds-work-live"
                enableUrlState={false}
                enableViewPersistence={false}
                showClosingBand={false}
                disableMotion={simulateReducedMotion}
                className="[&_.work-hero]:pt-12 [&_.work-hero]:pb-10"
              />
            )}
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
