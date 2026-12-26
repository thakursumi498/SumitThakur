import { Reveal } from "@/components/animations/Reveal";
import { projectMediaConfig } from "@/config/project-media";
import { cn } from "@/lib/utils";
import type { DeviceFrameColour, PhoneComposition, ProjectImageAsset } from "@/types";
import { PhoneMockup } from "./PhoneMockup";

export interface PhoneShowcaseProps {
  /** Distinct, genuine mobile screens (never duplicated to fill space) */
  screens: readonly ProjectImageAsset[];
  composition?: PhoneComposition;
  frameColour?: DeviceFrameColour;
  enableLightbox?: boolean;
  disableMotion?: boolean;
  label?: string;
  className?: string;
}

/**
 * Single / pair / trio / asymmetric phone compositions. Desktop arranges devices horizontally with
 * restrained vertical offsets; mobile switches to a readable native horizontal scroll-snap row
 * instead of shrinking devices into unreadable thumbnails. Entrances reuse the global `Reveal`.
 */
export function PhoneShowcase({
  screens,
  composition,
  frameColour = "charcoal",
  enableLightbox = false,
  disableMotion = false,
  label = "Mobile screens",
  className,
}: PhoneShowcaseProps) {
  if (screens.length === 0) return null;
  const visible = screens.slice(0, 3);
  const resolved: PhoneComposition =
    visible.length === 1 ? "single" : (composition ?? (visible.length === 2 ? "pair" : "trio"));
  const scrollable = visible.length > 1;
  const { phoneEntranceOffset, phoneStagger, entranceDuration } = projectMediaConfig.deviceMockup;

  return (
    <div
      className={cn("dm-phones", className)}
      data-composition={resolved}
      role="group"
      aria-label={label}
      tabIndex={scrollable ? 0 : undefined}
    >
      {visible.map((screen, index) => (
        <Reveal
          key={screen.id ?? screen.src}
          variant="slide-up"
          distance={phoneEntranceOffset}
          duration={entranceDuration}
          delay={index * phoneStagger}
          disabled={disableMotion}
          className="dm-phone-slot"
        >
          <PhoneMockup
            screen={screen}
            frameColour={frameColour}
            loading={index === 0 ? "eager" : "lazy"}
            lightboxItems={enableLightbox ? visible : undefined}
            lightboxIndex={index}
          />
        </Reveal>
      ))}
    </div>
  );
}
