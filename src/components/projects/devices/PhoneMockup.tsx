import { cn } from "@/lib/utils";
import type { DeviceFrameColour, ProjectImageAsset } from "@/types";
import { ProjectMediaImage } from "../media/ProjectMediaImage";

export interface PhoneMockupProps {
  /** Genuine mobile screenshot — never a desktop capture */
  screen: ProjectImageAsset;
  frameColour?: DeviceFrameColour;
  /** Neutral camera cutout (decorative) */
  showIsland?: boolean;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  lightboxItems?: readonly ProjectImageAsset[];
  lightboxIndex?: number;
  className?: string;
}

/**
 * Modern edge-to-edge phone: thin dark bezel, natural corner radius, restrained shadow. The product
 * interface remains the focus; the frame is decorative. Scales with container query units.
 */
export function PhoneMockup({
  screen,
  frameColour = "charcoal",
  showIsland = true,
  sizes = "(max-width: 768px) 60vw, 320px",
  priority = false,
  loading,
  lightboxItems,
  lightboxIndex = 0,
  className,
}: PhoneMockupProps) {
  const naturalAspect =
    screen.width > 0 && screen.height > 0 && screen.width / screen.height < 0.75
      ? `${screen.width} / ${screen.height}`
      : undefined;

  return (
    <div
      className={cn("dm-device dm-phone", className)}
      data-frame={frameColour}
      style={naturalAspect ? { aspectRatio: naturalAspect } : undefined}
    >
      <div className="dm-phone-body">
        {showIsland ? <span className="dm-phone-island" aria-hidden="true" /> : null}
        <div className="dm-phone-screen">
          <ProjectMediaImage
            asset={screen}
            sizes={sizes}
            priority={priority}
            loading={loading}
            lightboxItems={lightboxItems}
            lightboxIndex={lightboxIndex}
          />
        </div>
      </div>
    </div>
  );
}
