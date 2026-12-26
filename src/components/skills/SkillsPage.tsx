"use client";

import { useState } from "react";
import { skillsConfig } from "@/config/skills";
import type { SkillsToServiceLink } from "@/lib/relationships/skillsServices";
import type { PublishedTechnologyGraphData } from "@/types/ecosystem";
import type { PublishedSkillsPageData, PublishedTechnology } from "@/types/technology";
import { cn } from "@/lib/utils";
import { TechnologyEcosystemSection } from "./ecosystem";
import { FeaturedTechnologyStack } from "./FeaturedTechnologyStack";
import { SkillsHero } from "./SkillsHero";
import {
  CurrentlyExploringSection,
  EngineeringCapabilitiesSection,
  SkillsConclusion,
  SkillsUnpublishedOverview,
  TechnologyLogoMarquee,
} from "./SkillsSections";
import { TechnologyExplorer } from "./TechnologyExplorer";

export interface SkillsPageProps {
  data: PublishedSkillsPageData;
  graph?: PublishedTechnologyGraphData;
  capabilityServices?: Readonly<Record<string, readonly SkillsToServiceLink[]>>;
  headingAs?: "h1" | "h2";
  syncUrl?: boolean;
  showMarquee?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Complete Skills & Technologies Experience (Prompt 26).
 *
 * Coordinates one shared technology details drawer across Featured Stack,
 * Interactive Technology Explorer, and Currently Exploring sections.
 * When `data.totalPublishedCount === 0`, cleanly omits empty grids/filters and renders
 * the honest verified `SkillsUnpublishedOverview` + `SkillsConclusion`.
 */
export function SkillsPage({
  data,
  graph,
  capabilityServices,
  headingAs = "h1",
  syncUrl = skillsConfig.explorer.urlStateEnabled,
  showMarquee = skillsConfig.marquee.enabled,
  disableMotion = false,
  disableTransition = false,
  className,
}: SkillsPageProps) {
  const [externalSelected, setExternalSelected] = useState<{
    technology: PublishedTechnology;
    trigger: HTMLElement | null;
  } | null>(null);

  const hasPublishedTech = data.totalPublishedCount > 0;
  const subHeadingAs = headingAs === "h1" ? "h2" : "h3";
  const precedingSurface: "light" | "off-white" =
    data.exploringTechnologies.length > 0 ? "off-white" : "light";

  return (
    <article data-surface="light" data-skills-page="" className={cn("sk-page", className)}>
      <SkillsHero
        technologyCount={data.totalPublishedCount}
        headingAs={headingAs}
        disableMotion={disableMotion}
      />

      {hasPublishedTech ? (
        <>
          <FeaturedTechnologyStack
            technologies={data.featuredTechnologies}
            headingAs={subHeadingAs}
            onSelectTechnology={(technology, trigger) =>
              setExternalSelected({ technology, trigger })
            }
            disableMotion={disableMotion}
          />

          <TechnologyExplorer
            technologies={data.technologies}
            categories={data.categories}
            headingAs={subHeadingAs}
            syncUrl={syncUrl}
            externalSelected={externalSelected}
            onClearExternalSelected={() => setExternalSelected(null)}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
          />

          {showMarquee && data.featuredTechnologies.length >= 3 ? (
            <TechnologyLogoMarquee
              technologies={data.featuredTechnologies}
              disableMotion={disableMotion}
            />
          ) : null}

          {graph ? (
            <TechnologyEcosystemSection
              graph={graph}
              headingAs={subHeadingAs}
              precedingSurface={
                showMarquee && data.featuredTechnologies.length >= 3 ? "off-white" : "light"
              }
              onOpenTechnologyDetails={(technology, trigger) =>
                setExternalSelected({ technology, trigger })
              }
              isExternalModalOpen={externalSelected !== null}
              readDeepLink={syncUrl}
              disableMotion={disableMotion}
              disableTransition={disableTransition}
            />
          ) : null}

          <EngineeringCapabilitiesSection
            capabilities={data.capabilities}
            capabilityServices={capabilityServices}
            headingAs={subHeadingAs}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
          />

          <CurrentlyExploringSection
            technologies={data.exploringTechnologies}
            headingAs={subHeadingAs}
            onSelectTechnology={(technology, trigger) =>
              setExternalSelected({ technology, trigger })
            }
            disableMotion={disableMotion}
          />
        </>
      ) : (
        <SkillsUnpublishedOverview disableTransition={disableTransition} />
      )}

      <SkillsConclusion
        precedingSurface={precedingSurface}
        headingAs={subHeadingAs}
        disableMotion={disableMotion}
        disableTransition={disableTransition}
      />
    </article>
  );
}
