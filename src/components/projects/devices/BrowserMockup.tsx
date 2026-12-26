import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { DeviceFrameColour, ProjectImageAsset } from "@/types";
import { MediaCaption } from "../media/MediaCaption";
import { ProjectMediaImage } from "../media/ProjectMediaImage";
import { resolveScreenRatio } from "./deviceUtils";

export interface BrowserMockupProps {
  screenshot: ProjectImageAsset;
  /** Verified domain label only — omit when no real deployment exists (no fake address bar) */
  domainLabel?: string;
  showToolbar?: boolean;
  frameColour?: DeviceFrameColour;
  sizes?: string;
  priority?: boolean;
  enableLightbox?: boolean;
  mediaNumber?: string;
  mediaLabel?: string;
  showCaption?: boolean;
  className?: string;
}

/**
 * Decorative rectangular browser window for readable desktop screenshots. No functional-looking
 * controls, no security indicators; dots are purely decorative and hidden from assistive tech.
 */
export function BrowserMockup({
  screenshot,
  domainLabel,
  showToolbar = true,
  frameColour = "light",
  sizes = "(max-width: 768px) 94vw, (max-width: 1440px) 84vw, 1200px",
  priority = false,
  enableLightbox = false,
  mediaNumber,
  mediaLabel,
  showCaption = true,
  className,
}: BrowserMockupProps) {
  return (
    <figure className={cn("w-full", className)}>
      <div className="dm-device dm-browser" data-frame={frameColour}>
        {showToolbar ? (
          <div className="dm-browser-toolbar" aria-hidden="true">
            <span className="dm-browser-dots">
              <span />
              <span />
              <span />
            </span>
            {domainLabel ? <span className="dm-browser-domain">{domainLabel}</span> : null}
          </div>
        ) : null}
        <div
          className="dm-browser-screen"
          style={
            {
              ["--dm-screen-ar" as string]: resolveScreenRatio(screenshot, 1.6, 1.2, 2.2),
            } as CSSProperties
          }
        >
          <ProjectMediaImage
            asset={screenshot}
            sizes={sizes}
            priority={priority}
            lightboxItems={enableLightbox ? [screenshot] : undefined}
          />
        </div>
      </div>
      {showCaption ? (
        <MediaCaption caption={screenshot.caption} number={mediaNumber} label={mediaLabel} />
      ) : null}
    </figure>
  );
}
