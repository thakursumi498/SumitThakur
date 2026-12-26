import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { DeviceFrameColour, ProjectImageAsset } from "@/types";
import { MediaCaption } from "../media/MediaCaption";
import { ProjectMediaImage } from "../media/ProjectMediaImage";
import { resolveScreenRatio } from "./deviceUtils";

export interface LaptopMockupProps {
  screenshot: ProjectImageAsset;
  frameColour?: DeviceFrameColour;
  /** Subtle front-facing perspective (use only when visually justified) */
  perspective?: boolean;
  sizes?: string;
  priority?: boolean;
  enableLightbox?: boolean;
  mediaNumber?: string;
  mediaLabel?: string;
  showCaption?: boolean;
  className?: string;
}

/**
 * Premium minimal front-facing laptop frame (CSS only, no logos, no fake OS UI).
 * LaptopMockup > display (bezel, camera, screen) > hinge > base. The frame is decorative; the
 * verified screenshot is the meaningful media (`alt` supplied by the asset).
 */
export function LaptopMockup({
  screenshot,
  frameColour = "charcoal",
  perspective = false,
  sizes = "(max-width: 768px) 94vw, (max-width: 1440px) 80vw, 1100px",
  priority = false,
  enableLightbox = false,
  mediaNumber,
  mediaLabel,
  showCaption = true,
  className,
}: LaptopMockupProps) {
  return (
    <figure
      className={cn("dm-device dm-laptop", className)}
      data-frame={frameColour}
      data-perspective={perspective ? "true" : undefined}
    >
      <div className="dm-laptop-device">
        <div className="dm-laptop-lid">
          <span className="dm-laptop-camera" aria-hidden="true" />
          <div
            className="dm-laptop-screen"
            style={
              {
                ["--dm-screen-ar" as string]: resolveScreenRatio(screenshot, 1.6, 1.4, 1.9),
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
        <div className="dm-laptop-hinge" aria-hidden="true" />
        <div className="dm-laptop-base" aria-hidden="true" />
      </div>
      {showCaption ? (
        <MediaCaption caption={screenshot.caption} number={mediaNumber} label={mediaLabel} />
      ) : null}
    </figure>
  );
}
