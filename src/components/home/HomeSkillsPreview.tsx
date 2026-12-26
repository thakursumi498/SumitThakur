"use client";

import { AboutResumeAction } from "@/components/about/AboutResumeAction";
import { StaggerReveal } from "@/components/animations";
import { TechnologyIcon } from "@/components/skills/TechnologyIcon";
import { skillsConfig } from "@/config/skills";
import type { PublishedTechnology } from "@/types/technology";
import { cn } from "@/lib/utils";
import "@/styles/home-previews.css";

export interface HomeSkillsPreviewProps {
  technologies: readonly PublishedTechnology[];
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Editorial Homepage Skills Preview (Prompt 26 Sections 61–62).
 *
 * Strictly returns `null` when zero owner-approved featured technologies exist so the
 * Homepage maintains its pristine editorial rhythm without empty boxes or fake badges.
 */
export function HomeSkillsPreview({
  technologies,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: HomeSkillsPreviewProps) {
  if (!skillsConfig.homePreview.enabled || technologies.length === 0) {
    return null;
  }

  const Heading = headingAs;
  const headingId = "home-skills-preview-heading";
  const items = technologies.slice(0, skillsConfig.homePreview.maximumItems);

  return (
    <section
      id="home-skills"
      data-surface="light"
      data-home-skills-preview=""
      aria-labelledby={headingId}
      className={cn("sk-home-preview", className)}
    >
      <div className="about-container">
        <div className="sk-home-preview-grid">
          <div className="sk-home-preview-copy">
            <p className="sk-eyebrow">{skillsConfig.homePreview.eyebrow}</p>
            <Heading id={headingId} className="sk-section-heading">
              {skillsConfig.homePreview.headline}
            </Heading>
            <p className="sk-section-supporting">{skillsConfig.homePreview.supportingStatement}</p>

            <AboutResumeAction
              actionOverride={{
                label: skillsConfig.homePreview.ctaLabel,
                href: skillsConfig.homePreview.ctaHref,
                ariaLabel: "Explore my skills and technologies",
                transitionTitle: "Skills",
              }}
              disableMotion={disableMotion}
              disableTransition={disableTransition}
              className="mt-8"
            />
          </div>

          <StaggerReveal
            childSelector="[data-home-skill-tile]"
            stagger={0.055}
            duration={0.68}
            distance={18}
            disabled={disableMotion}
            className="sk-home-preview-tiles"
          >
            {items.map((tech) => (
              <div key={tech.id} data-home-skill-tile="" className="sk-home-tile">
                <TechnologyIcon
                  icon={tech.icon}
                  brandColor={tech.brandColor}
                  size="md"
                  surface="light"
                />
                <span className="sk-home-tile-name">{tech.name}</span>
                <span className="sk-home-tile-cat">{tech.primaryCategoryTitle}</span>
              </div>
            ))}
          </StaggerReveal>
        </div>
      </div>
    </section>
  );
}
