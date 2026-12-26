import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { DeviceFrameColour, ProjectImageAsset } from "@/types";
import { MediaCaption } from "../media/MediaCaption";
import { ProjectMediaImage } from "../media/ProjectMediaImage";
import { resolveScreenRatio } from "./deviceUtils";

export interface TabletMockupProps {
  screenshot: ProjectImageAsset;
  orientation?: "portrait" | "landscape";
  frameColour?: DeviceFrameColour;
  sizes?: string;
  priority?: boolean;
  enableLightbox?: boolean;
  mediaNumber?: string;
  mediaLabel?: string;
  showCaption?: boolean;
  bare?: boolean;
  className?: string;
}

/**
 * Optional tablet frame — only rendered when a genuine tablet capture exists. `bare` renders the
 * device without a `<figure>` caption wrapper for multi-device compositions.
 */
export function TabletMockup({
  screenshot,
  orientation = "landscape",
  frameColour = "charcoal",
  sizes = "(max-width: 768px) 80vw, 720px",
  priority = false,
  enableLightbox = false,
  mediaNumber,
  mediaLabel,
  showCaption = true,
  bare = false,
  className,
}: TabletMockupProps) {
  const device = (
    <div className="dm-device dm-tablet" data-frame={frameColour} data-orientation={orientation}>
      <div className="dm-tablet-body">
        <div
          className="dm-tablet-screen"
          style={
            {
              ["--dm-screen-ar" as string]:
                orientation === "portrait"
                  ? resolveScreenRatio(screenshot, 0.75, 0.6, 0.85)
                  : resolveScreenRatio(screenshot, 1.333, 1.2, 1.6),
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
    </div>
  );

  if (bare) return <div className={className}>{device}</div>;

  return (
    <figure className={cn("w-full", className)}>
      {device}
      {showCaption ? (
        <MediaCaption caption={screenshot.caption} number={mediaNumber} label={mediaLabel} />
      ) : null}
    </figure>
  );
}
