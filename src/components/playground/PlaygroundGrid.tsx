"use client";

import { useEffect, useState } from "react";
import { AnimatedLink, CommandPaletteTrigger, MotionPreference } from "@/components/interactions";
import { RevealHeading } from "@/components/motion";
import type { PlaygroundExperiment } from "@/data/experiments";
import { trackPortfolioEvent } from "@/lib/analytics/client";
import { DistortionExperiment } from "./DistortionExperiment";
import { DraggableComposition } from "./DraggableComposition";
import { ExperimentCard } from "./ExperimentCard";
import { MagneticField } from "./MagneticField";
import { MaterialExperiment } from "./MaterialExperiment";
import { TypographyExperiment } from "./TypographyExperiment";

export interface PlaygroundGridProps {
  experiments: readonly PlaygroundExperiment[];
  distortionSamples: readonly {
    readonly id: string;
    readonly label: string;
    readonly src: string;
    readonly alt: string;
  }[];
}

/**
 * Editorial Creative Playground Coordinator (Phase 8.4 Sections 14–22).
 *
 * Enforces mutual exclusion across WebGL experiments (`activeWebglExperimentId`) so at most
 * ONE WebGL canvas runs at a time, keeping GPU memory and frame timing lean.
 */
export function PlaygroundGrid({ experiments, distortionSamples }: PlaygroundGridProps) {
  const [activeWebglId, setActiveWebglId] = useState<string | null>(null);

  useEffect(() => {
    trackPortfolioEvent(
      "playground_opened",
      { source: "playground-route" },
      { dedupeKey: "pg:open" }
    );
  }, []);

  const activateExperiment = (experimentId: string) => {
    setActiveWebglId(experimentId);
    trackPortfolioEvent("experiment_activated", { experimentId });
  };

  return (
    <article data-surface="light" data-playground-page="" className="pg-page">
      <section className="pg-hero" aria-labelledby="playground-heading">
        <div className="pg-container">
          <p className="pg-eyebrow">Creative Lab · Personal Experiments</p>
          <RevealHeading as="h1" id="playground-heading" trigger="mount" className="pg-heading">
            An ongoing experiment.
          </RevealHeading>

          <div className="pg-hero-bottom">
            <p className="pg-intro">
              Small creative engineering studies exploring pointer physics, variable typography,
              real-time PBR materials, and GLSL shaders. Clearly separate from production{" "}
              <span className="whitespace-nowrap">
                <AnimatedLink href="/work" persistentUnderline transitionTitle="Work">
                  project case studies
                </AnimatedLink>
                .
              </span>
            </p>

            <div className="pg-hero-controls">
              <MotionPreference tone="light" />
              <CommandPaletteTrigger tone="light" label="Jump" />
            </div>
          </div>

          <div className="pg-rule" aria-hidden="true" />
        </div>
      </section>

      <section className="pg-grid-section" aria-label="Interactive creative coding experiments">
        <div className="pg-container">
          <div className="pg-grid">
            {experiments.map((experiment) => (
              <ExperimentCard key={experiment.id} experiment={experiment}>
                {experiment.id === "magnetic-field" ? <MagneticField /> : null}
                {experiment.id === "interactive-typography" ? <TypographyExperiment /> : null}
                {experiment.id === "interactive-material" ? (
                  <MaterialExperiment
                    isActive={activeWebglId === experiment.id}
                    onActivate={() => activateExperiment(experiment.id)}
                    onDeactivate={() =>
                      setActiveWebglId((cur) => (cur === experiment.id ? null : cur))
                    }
                  />
                ) : null}
                {experiment.id === "image-distortion" ? (
                  <DistortionExperiment
                    sampleImages={distortionSamples}
                    isActive={activeWebglId === experiment.id}
                    onActivate={() => activateExperiment(experiment.id)}
                    onDeactivate={() =>
                      setActiveWebglId((cur) => (cur === experiment.id ? null : cur))
                    }
                  />
                ) : null}
                {experiment.id === "draggable-composition" ? <DraggableComposition /> : null}
              </ExperimentCard>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
