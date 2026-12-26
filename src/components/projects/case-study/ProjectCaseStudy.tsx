import type { CSSProperties } from "react";
import { getPublicProjectLinks } from "@/lib/projects";
import { getRenderableCaseStudySections } from "@/lib/projects/caseStudyContent";
import type { Project, ProjectNavigationContext } from "@/types";
import { ProjectLightboxProvider } from "../media/ProjectLightbox";
import { ProjectCaseStudyController } from "./ProjectCaseStudyController";
import { ProjectCover } from "./ProjectCover";
import { ProjectExternalLinks } from "./ProjectExternalLinks";
import { ProjectHero } from "./ProjectHero";
import { ProjectMetadata } from "./ProjectMetadata";
import { ProjectNavigation } from "./ProjectNavigation";
import { ProjectSectionRenderer } from "./ProjectSectionRenderer";

export interface ProjectCaseStudyProps {
  project: Project;
  nextProject?: Project | null;
  navigation?: ProjectNavigationContext | null;
  /** Override semantic heading level when rendered inside nested dev playgrounds */
  heroHeadingAs?: "h1" | "h2" | "h3";
  sectionHeadingAs?: "h2" | "h3" | "h4";
  coverLayout?: "full-width" | "contained";
  omitCoverWhenMissing?: boolean;
  showBackLink?: boolean;
  showNextNavigation?: boolean;
  syncGlobalNavigation?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  replayKey?: number;
  showContents?: boolean;
  allowFixtureMetrics?: boolean;
  className?: string;
}

/**
 * Reusable Dynamic Project Case Study Template (Prompt 17 Sections 18–36).
 *
 * Powers every existing and future `/work/[slug]` page from ONE canonical project record:
 * 01. Global Navigation (contextual light/dark sync via `ProjectCaseStudyController`)
 * 02. ProjectHero (oversized responsive title + back link + primary category)
 * 03. ProjectMetadata (2–4 verified-only editorial columns)
 * 04. ProjectExternalLinks (validated public circular magnetic CTA when available)
 * 05. ProjectCover (verified cover image/video or honest neutral editorial matte fallback)
 * 06. ProjectOverview (truthful asymmetric summary & domain context)
 * 07. ProjectSectionRenderer (exhaustive discriminated-union section composition)
 * 08. ProjectNavigation (published neighbours, editorial preview, and archive return)
 */
export function ProjectCaseStudy({
  project,
  nextProject = null,
  navigation,
  heroHeadingAs = "h1",
  sectionHeadingAs = "h2",
  coverLayout = "contained",
  omitCoverWhenMissing = false,
  showBackLink = true,
  showNextNavigation = true,
  syncGlobalNavigation = true,
  disableMotion = false,
  disableTransition = false,
  replayKey = 0,
  showContents,
  allowFixtureMetrics = false,
  className,
}: ProjectCaseStudyProps) {
  const themeStyle = {
    "--cs-bg": project.theme.background,
    "--cs-fg": project.theme.foreground,
    "--cs-accent": project.theme.accent,
    "--cs-cover-bg": project.theme.coverBackground,
    "--cs-media-bg": project.theme.mediaBackground,
  } as CSSProperties;

  const hasCoverElement =
    !omitCoverWhenMissing || Boolean(project.assets.cover?.src || project.assets.coverVideo?.src);
  const publicLinks = getPublicProjectLinks(project);
  const showFixtureMetrics =
    process.env.NODE_ENV !== "production" && !project.published && allowFixtureMetrics;
  const sections = getRenderableCaseStudySections(project, showFixtureMetrics);

  return (
    <ProjectCaseStudyController
      key={project.id}
      projectId={project.id}
      projectSlug={project.slug}
      projectTitle={project.title}
      navigationTheme={project.theme.navigationTheme}
      contrastMode={project.theme.textContrastMode}
      themeStyle={themeStyle}
      syncGlobalNavigation={syncGlobalNavigation}
      disableMotion={disableMotion}
      replayKey={replayKey}
      className={className}
    >
      <ProjectLightboxProvider>
        <ProjectHero
          project={project}
          headingAs={heroHeadingAs}
          showBackLink={showBackLink}
          disableTransition={disableTransition}
        />

        <ProjectMetadata project={project} />

        <ProjectExternalLinks
          project={project}
          overlapCover={hasCoverElement}
          disableMotion={disableMotion}
        />

        <ProjectCover
          project={project}
          layout={coverLayout}
          omitWhenMissing={omitCoverWhenMissing}
          priority={heroHeadingAs === "h1"}
          disableMotion={disableMotion}
          replayKey={replayKey}
        />

        <ProjectSectionRenderer
          project={project}
          sections={sections}
          headingAs={sectionHeadingAs}
          anchorPrefix={heroHeadingAs === "h1" ? undefined : `cs-${project.id}-`}
          showContents={showContents}
          allowFixtureMetrics={showFixtureMetrics}
        />

        {sections.length > 0 && publicLinks.length > 0 ? (
          <ProjectExternalLinks project={project} variant="footer" disableMotion={disableMotion} />
        ) : null}

        {showNextNavigation ? (
          <ProjectNavigation
            nextProject={navigation ? (navigation.next?.project ?? null) : nextProject}
            previousProject={navigation?.previous}
            nextPosition={navigation?.next ?? undefined}
            sourceId={project.id}
            headingAs={sectionHeadingAs}
            disableTransition={disableTransition}
            disableMotion={disableMotion}
          />
        ) : null}
      </ProjectLightboxProvider>
    </ProjectCaseStudyController>
  );
}
