"use client";

import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { StaggerReveal } from "@/components/animations";
import { Magnetic } from "@/components/interactions/Magnetic";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { skillsConfig, skillsMotionConfig } from "@/config/skills";
import type { PublishedTechnology } from "@/types/technology";
import { cn } from "@/lib/utils";
import { TechnologyIcon } from "./TechnologyIcon";

export interface FeaturedTechnologyStackProps {
  technologies: readonly PublishedTechnology[];
  eyebrow?: string;
  headline?: string;
  supportingStatement?: string;
  headingAs?: "h2" | "h3";
  onSelectTechnology?: (tech: PublishedTechnology, trigger: HTMLElement | null) => void;
  magneticEnabled?: boolean;
  disableMotion?: boolean;
  className?: string;
}

/**
 * Editorial Primary Stack Showcase (Prompt 26 Sections 19–25).
 *
 * Strictly returns `null` when zero owner-approved featured technologies exist.
 * Uses one grouped `StaggerReveal` trigger instead of creating per-icon triggers.
 */
export function FeaturedTechnologyStack({
  technologies,
  eyebrow = skillsConfig.featured.eyebrow,
  headline = skillsConfig.featured.headline,
  supportingStatement = skillsConfig.featured.supportingStatement,
  headingAs = "h2",
  onSelectTechnology,
  magneticEnabled = true,
  disableMotion = false,
  className,
}: FeaturedTechnologyStackProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (!skillsConfig.featured.enabled || technologies.length === 0) {
    return null;
  }

  const Heading = headingAs;
  const headingId = "featured-stack-heading";
  const interactive = Boolean(onSelectTechnology);

  return (
    <section
      id="primary-stack"
      data-surface="light"
      data-featured-stack=""
      aria-labelledby={headingId}
      className={cn("sk-featured-section", className)}
    >
      <div className="about-container">
        <div className="sk-featured-grid">
          <div className="sk-featured-header">
            <p className="sk-eyebrow">{eyebrow}</p>
            <Heading id={headingId} className="sk-section-heading">
              {headline}
            </Heading>
            <p className="sk-section-supporting">{supportingStatement}</p>
          </div>

          <div className="sk-featured-tiles-wrap">
            <StaggerReveal
              childSelector="[data-featured-tile]"
              stagger={skillsMotionConfig.technologyRevealStagger}
              duration={skillsMotionConfig.technologyRevealDuration}
              distance={24}
              disabled={effectiveReduced}
              className="sk-featured-tiles"
            >
              {technologies.map((tech) => {
                const tileContent = (
                  <>
                    <div className="sk-featured-tile-top">
                      <TechnologyIcon
                        icon={tech.icon}
                        brandColor={tech.brandColor}
                        size="lg"
                        surface="light"
                      />
                      {interactive ? (
                        <ArrowUpRight
                          className="sk-tile-arrow h-4 w-4 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>

                    <div className="sk-featured-tile-body">
                      <p className="sk-featured-tile-name">{tech.name}</p>
                      <p className="sk-featured-tile-meta">
                        {tech.primaryCategoryTitle}
                        {tech.usageLabel ? ` · ${tech.usageLabel}` : ""}
                      </p>
                    </div>
                  </>
                );

                if (interactive && onSelectTechnology) {
                  const buttonNode = (
                    <button
                      type="button"
                      className="sk-featured-tile sk-featured-tile--interactive"
                      onClick={(event) => onSelectTechnology(tech, event.currentTarget)}
                    >
                      {tileContent}
                      <span className="sr-only"> — View details</span>
                    </button>
                  );

                  return (
                    <div key={tech.id} data-featured-tile="">
                      {magneticEnabled && !effectiveReduced ? (
                        <Magnetic
                          preset="subtle"
                          strength={0.18}
                          innerStrength={0.08}
                          maxOffsetPx={7}
                          className="block h-full w-full"
                        >
                          {buttonNode}
                        </Magnetic>
                      ) : (
                        buttonNode
                      )}
                    </div>
                  );
                }

                return (
                  <div key={tech.id} data-featured-tile="" className="sk-featured-tile">
                    {tileContent}
                  </div>
                );
              })}
            </StaggerReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
