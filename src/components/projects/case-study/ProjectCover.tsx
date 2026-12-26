import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Project, ProjectCoverVariant, ProjectMediaAspectRatio } from "@/types";
import { LaptopMockup } from "../devices/LaptopMockup";
import { MultiDeviceShowcase } from "../devices/MultiDeviceShowcase";
import { ProjectMediaFrame } from "../media/ProjectMediaFrame";
import { ProjectVideo } from "../media/ProjectVideo";

import { CoverDeviceEntrance } from "./ProjectCaseStudyController";

export interface ProjectCoverProps {
  project: Project;
  /** Legacy layout hint used when `project.coverConfig.variant` is not set */
  layout?: "full-width" | "contained";
  aspectRatio?: ProjectMediaAspectRatio;
  /** When true, omits the cover block completely if no verified media exists */
  omitWhenMissing?: boolean;
  /** Mark the cover image as the LCP priority image (live route) */
  priority?: boolean;
  disableMotion?: boolean;
  replayKey?: number;
  className?: string;
}

function resolveVariant(project: Project, layout: "full-width" | "contained"): ProjectCoverVariant {
  const requested = project.coverConfig.variant;
  const hasImage = Boolean(project.assets.cover?.src);
  const hasVideo = Boolean(project.assets.coverVideo?.src);

  if (requested === "video") return hasVideo ? "video" : "text-led";
  if (requested === "text-led") return "text-led";
  if (requested) return hasImage ? requested : "text-led";
  if (hasVideo) return "video";
  if (hasImage) return layout === "full-width" ? "full-bleed" : "contained";
  return "text-led";
}

/**
 * Cinematic cover system (Prompt 18 Sections 10–12): seven composition variants
 * (full-bleed, contained, laptop, multi-device, video, editorial, text-led), data-driven backgrounds,
 * and a single LCP-safe reveal (scale normalization 1.06 → 1). Never renders fabricated screenshots;
 * with no verified media it presents an honest text-led composition (or omits entirely).
 */
export function ProjectCover({
  project,
  layout = "contained",
  aspectRatio,
  omitWhenMissing = false,
  priority = true,
  disableMotion = false,
  replayKey = 0,
  className,
}: ProjectCoverProps) {
  const cfg = project.coverConfig;
  const cover = project.assets.cover;
  const coverVideo = project.assets.coverVideo ?? null;
  const variant = resolveVariant(project, layout);
  const ratio = aspectRatio ?? cfg.aspectRatio ?? "16:9";
  const background = cfg.background ?? project.theme.coverBackground;
  const enableReveal = (cfg.enableReveal ?? true) && !disableMotion;
  const enableParallax = (cfg.enableParallax ?? false) && !disableMotion;
  const bandStyle = { ["--pm-band-bg" as string]: background } as CSSProperties;

  if (omitWhenMissing && variant === "text-led") return null;

  const frame = (sizes: string) =>
    cover ? (
      <ProjectMediaFrame
        asset={cover}
        aspectRatio={ratio}
        sizes={sizes}
        priority={priority}
        revealMode="scale"
        revealTrigger="immediate"
        enableReveal={enableReveal}
        enableParallax={enableParallax}
        enableLightbox={cfg.enableLightbox ?? false}
        background={background}
        replayKey={replayKey}
      />
    ) : null;

  let content: ReactNode;

  switch (variant) {
    case "full-bleed":
      content = <div className="cs-cover-bleed">{frame("100vw")}</div>;
      break;

    case "editorial":
      content = (
        <div className="cs-container">
          <div
            className="cs-cover-editorial"
            style={{ backgroundColor: cfg.background ?? "var(--cs-media-bg)" }}
          >
            {frame("(max-width: 768px) 90vw, (max-width: 1440px) 80vw, 1200px")}
          </div>
        </div>
      );
      break;

    case "laptop":
      content = cover ? (
        <div className="cs-cover-band" style={bandStyle}>
          <div className="cs-container">
            <CoverDeviceEntrance disabled={!enableReveal} replayKey={replayKey}>
              <LaptopMockup
                screenshot={cover}
                frameColour={cfg.frameColour ?? "silver"}
                priority={priority}
                enableLightbox={cfg.enableLightbox}
              />
            </CoverDeviceEntrance>
          </div>
        </div>
      ) : null;
      break;

    case "multi-device": {
      const phone = project.assets.mobileScreenshots[0];
      content = cover ? (
        <div className="cs-cover-band" style={bandStyle}>
          <div className="cs-container">
            <CoverDeviceEntrance disabled={!enableReveal} replayKey={replayKey}>
              {phone ? (
                <MultiDeviceShowcase
                  composition="laptop-phone"
                  primary={cover}
                  phone={phone}
                  frameColour={cfg.frameColour ?? "silver"}
                  priority={priority}
                  disableMotion
                  enableLightbox={cfg.enableLightbox}
                />
              ) : (
                <LaptopMockup
                  screenshot={cover}
                  frameColour={cfg.frameColour ?? "silver"}
                  priority={priority}
                />
              )}
            </CoverDeviceEntrance>
          </div>
        </div>
      ) : null;
      break;
    }

    case "video":
      content = coverVideo ? (
        <div className={layout === "full-width" ? "cs-cover-bleed" : "cs-container"}>
          <ProjectVideo video={coverVideo} title={`${project.title} demonstration`} />
        </div>
      ) : null;
      break;

    case "contained":
      content = (
        <div className="cs-container">
          <div
            className="cs-cover-frame cs-cover-frame--contained"
            style={{ backgroundColor: background }}
          >
            {frame("(max-width: 768px) 90vw, (max-width: 1440px) 82vw, 1280px")}
          </div>
        </div>
      );
      break;

    default:
      content = (
        <div className="cs-container">
          <div
            aria-hidden="true"
            data-cover-state="text-led"
            className="cs-cover-fallback"
            style={{ backgroundColor: project.theme.coverBackground }}
          >
            <p className="cs-cover-wordmark">{project.title}</p>
          </div>
        </div>
      );
  }

  if (!content) return null;

  return (
    <section
      aria-label={variant === "text-led" ? undefined : `${project.title} visual showcase`}
      data-cs-cover=""
      data-cover-variant={variant}
      className={cn("cs-cover-section", className)}
    >
      {cover?.isDemo && variant !== "video" && variant !== "text-led" ? (
        <p data-concept-cover="" className="cs-container type-caption pb-3">
          Illustrative project cover
        </p>
      ) : null}
      {content}
    </section>
  );
}
