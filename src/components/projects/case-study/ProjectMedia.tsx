import type { CSSProperties, ReactNode } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { projectMediaConfig } from "@/config/project-media";
import { cn } from "@/lib/utils";
import type {
  CaseStudySection,
  CaseStudySectionTheme,
  MediaBehaviorOptions,
  SingleImageCaseStudySection,
} from "@/types";
import { BrowserMockup } from "../devices/BrowserMockup";
import { LaptopMockup } from "../devices/LaptopMockup";
import { MultiDeviceShowcase } from "../devices/MultiDeviceShowcase";
import { PhoneShowcase } from "../devices/PhoneShowcase";
import { TabletMockup } from "../devices/TabletMockup";
import { AsymmetricMedia } from "../media/AsymmetricMedia";
import { FeatureMedia } from "../media/FeatureMedia";
import { FullWidthMedia } from "../media/FullWidthMedia";
import { MediaCaption } from "../media/MediaCaption";
import { ProjectGallery } from "../media/ProjectGallery";
import { ProjectImageGrid } from "../media/ProjectImageGrid";
import { ProjectVideo } from "../media/ProjectVideo";

type MediaSectionTypeName =
  | "single-image"
  | "image-grid"
  | "gallery"
  | "laptop"
  | "browser"
  | "phone"
  | "tablet"
  | "multi-device"
  | "full-width-media"
  | "feature-media"
  | "asymmetric-media"
  | "video";

export type RenderableMediaSection = Extract<CaseStudySection, { type: MediaSectionTypeName }>;

const DEVICE_BAND_TYPES: ReadonlySet<string> = new Set([
  "laptop",
  "browser",
  "phone",
  "tablet",
  "multi-device",
]);

function themeAttr(theme?: CaseStudySectionTheme): string | undefined {
  return theme && theme !== "inherit" ? theme : undefined;
}

interface MediaSectionShellProps {
  section: RenderableMediaSection;
  headingAs: "h2" | "h3" | "h4";
  /** Render children edge-to-edge (full-bleed media) instead of inside the container */
  bleed?: boolean;
  anchor?: string;
  children: ReactNode;
}

/** Shared editorial shell: optional header, tinted device band, consistent vertical rhythm. */
function MediaSectionShell({
  section,
  headingAs: HeadingTag,
  bleed = false,
  anchor = `cs-sec-${section.id}`,
  children,
}: MediaSectionShellProps) {
  const headingId = `${anchor}-title`;
  const hasHeader = Boolean(section.eyebrow || section.heading || section.description);
  const isBand = DEVICE_BAND_TYPES.has(section.type) || Boolean(section.background);
  const bandStyle =
    section.background || isBand
      ? ({
          ["--pm-band-bg" as string]: section.background ?? "var(--cs-media-bg)",
        } as CSSProperties)
      : undefined;

  return (
    <section
      id={anchor}
      tabIndex={-1}
      aria-labelledby={section.heading ? headingId : undefined}
      aria-label={!section.heading ? (section.eyebrow ?? mediaSectionLabel(section)) : undefined}
      data-cs-section-id={section.id}
      data-cs-section-type={section.type}
      data-section-theme={themeAttr(section.theme)}
      style={bandStyle}
      className={cn("cs-media-section cs-section--bordered", isBand && "cs-media-band")}
    >
      {hasHeader ? (
        <div className="cs-container">
          <div className="mb-10 max-w-2xl">
            {section.eyebrow ? <p className="cs-eyebrow">{section.eyebrow}</p> : null}
            {section.heading ? (
              <HeadingTag id={headingId} className="type-heading-lg mt-3 text-[var(--cs-fg)]">
                {section.heading}
              </HeadingTag>
            ) : null}
            {section.description ? <p className="cs-body mt-4">{section.description}</p> : null}
          </div>
        </div>
      ) : null}
      {bleed ? children : <div className="cs-container">{children}</div>}
    </section>
  );
}

function mediaSectionLabel(section: RenderableMediaSection): string {
  switch (section.type) {
    case "gallery":
      return "Project gallery";
    case "laptop":
    case "browser":
    case "multi-device":
      return "Desktop interface showcase";
    case "phone":
      return "Mobile interface showcase";
    case "tablet":
      return "Tablet interface showcase";
    case "video":
      return "Project video";
    default:
      return "Project media";
  }
}

function behavior(section: MediaBehaviorOptions) {
  return {
    enableReveal: section.enableReveal ?? true,
    enableParallax: section.enableParallax ?? false,
    enableLightbox: section.enableLightbox ?? false,
  };
}

/** Wraps a device composition with the global `Reveal` entrance (slide-up) */
function DeviceEntrance({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <Reveal
      variant="slide-up"
      distance={projectMediaConfig.deviceMockup.laptopEntranceOffset}
      duration={projectMediaConfig.deviceMockup.entranceDuration}
      disabled={disabled}
    >
      {children}
    </Reveal>
  );
}

/**
 * Data-driven media section dispatcher (Prompt 18 Section 43). Exhaustive over every media
 * section variant; each variant maps to exactly one reusable component.
 */
export function ProjectMediaSection({
  section,
  headingAs = "h2",
  anchor,
}: {
  section: RenderableMediaSection;
  anchor?: string;
  headingAs?: "h2" | "h3" | "h4";
}) {
  const fx = behavior(section);

  switch (section.type) {
    case "single-image":
      return (
        <MediaSectionShell
          section={section}
          headingAs={headingAs}
          anchor={anchor}
          bleed={section.layout === "full-bleed"}
        >
          <FullWidthMedia
            image={section.image}
            layout={section.layout === "full-bleed" ? "full-bleed" : "contained"}
            aspectRatio={section.aspectRatio}
            {...fx}
          />
        </MediaSectionShell>
      );

    case "image-grid":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <ProjectImageGrid
            images={section.images}
            layout={section.layout ?? (section.columns === 3 ? "trio" : "equal-2")}
            {...fx}
          />
        </MediaSectionShell>
      );

    case "gallery":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <ProjectGallery
            images={section.images}
            aspectRatio={section.aspectRatio}
            showThumbnails={section.showThumbnails}
            showCounter={section.showCounter}
            loop={section.loop}
            enableLightbox={section.enableLightbox ?? projectMediaConfig.gallery.enableLightbox}
            background={section.background}
            label={section.heading ?? "Project gallery"}
          />
        </MediaSectionShell>
      );

    case "laptop":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <DeviceEntrance>
            <LaptopMockup
              screenshot={section.screenshot}
              frameColour={section.frameColour}
              perspective={section.perspective}
              enableLightbox={fx.enableLightbox}
              mediaNumber={section.mediaNumber}
              mediaLabel={section.mediaLabel}
            />
          </DeviceEntrance>
        </MediaSectionShell>
      );

    case "browser":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <DeviceEntrance>
            <BrowserMockup
              screenshot={section.screenshot}
              domainLabel={section.domainLabel}
              showToolbar={section.showToolbar}
              enableLightbox={fx.enableLightbox}
              mediaNumber={section.mediaNumber}
              mediaLabel={section.mediaLabel}
            />
          </DeviceEntrance>
        </MediaSectionShell>
      );

    case "phone":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <figure>
            <PhoneShowcase
              screens={section.screens}
              composition={section.composition}
              frameColour={section.frameColour}
              enableLightbox={fx.enableLightbox}
              label={section.mediaLabel ?? "Mobile screens"}
            />
            <MediaCaption
              number={section.mediaNumber}
              label={section.mediaLabel}
              caption={section.screens.length === 1 ? section.screens[0]?.caption : undefined}
            />
          </figure>
        </MediaSectionShell>
      );

    case "tablet":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <DeviceEntrance>
            <TabletMockup
              screenshot={section.screenshot}
              orientation={section.orientation}
              frameColour={section.frameColour}
              enableLightbox={fx.enableLightbox}
              mediaNumber={section.mediaNumber}
              mediaLabel={section.mediaLabel}
            />
          </DeviceEntrance>
        </MediaSectionShell>
      );

    case "multi-device":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <figure>
            <MultiDeviceShowcase
              composition={section.composition}
              primary={section.primary}
              secondary={section.secondary}
              tablet={section.tablet}
              phone={section.phone}
              frameColour={section.frameColour}
              enableLightbox={fx.enableLightbox}
            />
            <MediaCaption
              number={section.mediaNumber}
              label={section.mediaLabel}
              caption={section.primary.caption}
            />
          </figure>
        </MediaSectionShell>
      );

    case "full-width-media":
      return (
        <MediaSectionShell
          section={section}
          headingAs={headingAs}
          anchor={anchor}
          bleed={section.layout === "full-bleed"}
        >
          <FullWidthMedia
            image={section.image}
            video={section.video}
            layout={section.layout}
            aspectRatio={section.aspectRatio}
            mediaNumber={section.mediaNumber}
            mediaLabel={section.mediaLabel}
            videoTitle={section.heading ?? "Project demonstration"}
            background={section.background}
            {...fx}
          />
        </MediaSectionShell>
      );

    case "feature-media":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <FeatureMedia
            image={section.image}
            title={section.title}
            summary={section.summary}
            placement={section.placement}
            headingAs={headingAs === "h2" ? "h3" : "h4"}
            mediaNumber={section.mediaNumber}
            mediaLabel={section.mediaLabel}
            background={section.background}
            {...fx}
          />
        </MediaSectionShell>
      );

    case "asymmetric-media":
      return (
        <MediaSectionShell section={section} headingAs={headingAs} anchor={anchor}>
          <AsymmetricMedia
            images={section.images}
            layout={section.layout}
            background={section.background}
            {...fx}
          />
        </MediaSectionShell>
      );

    case "video":
      return (
        <MediaSectionShell
          section={section}
          headingAs={headingAs}
          anchor={anchor}
          bleed={section.layout === "full-bleed"}
        >
          <ProjectVideo
            video={section.video}
            title={section.heading ?? "Project demonstration"}
            mediaNumber={section.mediaNumber}
            mediaLabel={section.mediaLabel}
          />
        </MediaSectionShell>
      );

    default: {
      const _exhaustive: never = section;
      return _exhaustive;
    }
  }
}

/** Standalone single-image section (used by architecture diagrams) */
export function ProjectSingleImageSection({
  section,
  headingAs = "h2",
}: {
  section: SingleImageCaseStudySection;
  headingAs?: "h2" | "h3" | "h4";
}) {
  return <ProjectMediaSection section={section} headingAs={headingAs} />;
}
