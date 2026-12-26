import { SplitTextReveal } from "@/components/animations/SplitTextReveal";
import { DistortionImage, ImageReveal } from "@/components/effects";
import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { projectNavigationConfig } from "@/config/project-navigation";
import { getNextProjectMedia, getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type { Project, ProjectPosition } from "@/types";
import { ProjectMediaFrame } from "../media/ProjectMediaFrame";
import { NextProjectMotion } from "./NextProjectMotion";

export interface NextProjectSectionProps {
  project: Project;
  position?: ProjectPosition;
  sourceId: string;
  headingAs?: "h2" | "h3" | "h4";
  disableMotion?: boolean;
  disableTransition?: boolean;
}

export function NextProjectSection({
  project,
  position,
  sourceId,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
}: NextProjectSectionProps) {
  const labelId = `next-label-${sourceId}`;
  const positionId = `next-position-${sourceId}`;
  const showPosition = position && projectNavigationConfig.showProjectPosition;
  const media = getNextProjectMedia(project.assets);
  const visual = media
    ? {
        ...media,
        objectFit: media.objectFit ?? "contain",
        priority: false,
        loading: "lazy" as const,
      }
    : null;

  return (
    <section aria-labelledby={labelId} data-next-project={project.slug} className="pn-section">
      <div className="cs-container">
        <NextProjectMotion disabled={disableMotion}>
          <div className="pn-kicker">
            <p id={labelId}>Next project</p>
            {showPosition ? (
              <div className="pn-position">
                <span aria-hidden="true">
                  {String(position.position).padStart(2, "0")} /{" "}
                  {String(position.total).padStart(2, "0")}
                </span>
                <span className="sr-only" id={positionId}>
                  Project {position.position} of {position.total}
                </span>
              </div>
            ) : null}
          </div>
          <TransitionLink
            href={getProjectCaseStudyHref(project)}
            transitionTitle={project.title}
            prefetch={projectNavigationConfig.prefetchNext ? true : false}
            disableTransition={disableTransition}
            aria-describedby={showPosition ? `${labelId} ${positionId}` : labelId}
            data-next-project-slug={project.slug}
            data-cursor={disableMotion ? undefined : "next"}
            className="pn-primary-link"
          >
            <div className="pn-link-heading">
              <div className="pn-heading-copy">
                <SplitTextReveal
                  as={headingAs}
                  className="pn-title"
                  disabled={disableMotion}
                  start="top 90%"
                  duration={projectNavigationConfig.titleRevealDuration}
                >
                  {project.title}
                </SplitTextReveal>
                <p className="pn-category">{project.primaryCategory}</p>
              </div>
              <span aria-hidden="true" className="pn-arrow">
                <Magnetic preset="standard" maxOffsetPx={16} disabled={disableMotion}>
                  <span className="pn-arrow-face">
                    <ArrowUpRight
                      className="pn-arrow-icon"
                      strokeWidth={ICON_STROKE_WIDTH}
                      focusable="false"
                    />
                  </span>
                </Magnetic>
              </span>
            </div>
            <div className="pn-divider" data-next-divider="" aria-hidden="true" />
            {visual ? (
              <div className="pn-preview" data-next-preview="">
                <div data-next-expansion="" className="pn-expansion">
                  {visual.objectFit === "cover" && !visual.objectPosition ? (
                    <ImageReveal
                      variant="clip"
                      trigger="scroll"
                      enabled={!disableMotion}
                      style={{
                        aspectRatio: "16 / 10",
                        backgroundColor: visual.background ?? project.theme.coverBackground,
                      }}
                    >
                      <DistortionImage
                        src={visual.src}
                        alt={visual.alt}
                        sizes="(max-width: 767px) 90vw, (max-width: 1599px) 88vw, 1344px"
                        blurDataURL={visual.blurDataURL}
                        backgroundColor={visual.background ?? project.theme.coverBackground}
                        surface="nextProject"
                        effectVariant="liquid"
                        fallbackBehavior="standard-image"
                        enableWebGL={!disableMotion}
                        shaderTargetWidthPx={1080}
                        fallbackTitle={project.title}
                        fallbackSubtitle={project.primaryCategory}
                      />
                    </ImageReveal>
                  ) : (
                    <ProjectMediaFrame
                      asset={visual}
                      aspectRatio="16:10"
                      sizes="(max-width: 767px) 90vw, (max-width: 1599px) 88vw, 1344px"
                      background={visual.background ?? project.theme.coverBackground}
                      enableReveal={!disableMotion}
                      enableParallax={
                        !disableMotion && visual.objectFit === "cover" && !visual.objectPosition
                      }
                      maxParallaxPx={projectNavigationConfig.preview.maxParallaxPx}
                      showCaption={false}
                    />
                  )}
                </div>
              </div>
            ) : null}
          </TransitionLink>
          {visual?.caption ? <p className="pn-preview-caption">{visual.caption}</p> : null}
        </NextProjectMotion>
      </div>
    </section>
  );
}
