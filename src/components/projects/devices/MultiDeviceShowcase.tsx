import { Reveal } from "@/components/animations/Reveal";
import { projectMediaConfig } from "@/config/project-media";
import { cn } from "@/lib/utils";
import type { DeviceFrameColour, MultiDeviceComposition, ProjectImageAsset } from "@/types";
import { BrowserMockup } from "./BrowserMockup";
import { LaptopMockup } from "./LaptopMockup";
import { PhoneMockup } from "./PhoneMockup";
import { TabletMockup } from "./TabletMockup";

export interface MultiDeviceShowcaseProps {
  composition: MultiDeviceComposition;
  primary: ProjectImageAsset;
  secondary?: ProjectImageAsset;
  tablet?: ProjectImageAsset;
  phone?: ProjectImageAsset;
  frameColour?: DeviceFrameColour;
  enableLightbox?: boolean;
  disableMotion?: boolean;
  priority?: boolean;
  className?: string;
}

/**
 * Responsive multi-device composition (laptop/browser + tablet/phone, or two desktop captures).
 * Desktop: large primary device with smaller companions overlapping the lower edge with generous
 * negative space. Narrow containers (`@container < 42rem`): companions stack in flow — never
 * overlapping the primary interface. Requires each device's genuine, distinct screenshot.
 */
export function MultiDeviceShowcase({
  composition,
  primary,
  secondary,
  tablet,
  phone,
  frameColour = "charcoal",
  enableLightbox = false,
  disableMotion = false,
  priority = false,
  className,
}: MultiDeviceShowcaseProps) {
  const { laptopEntranceOffset, phoneEntranceOffset, entranceDuration, phoneStagger } =
    projectMediaConfig.deviceMockup;
  const usesBrowser = composition === "browser-phone" || composition === "dual-desktop";
  const showTablet =
    Boolean(tablet) && (composition === "tablet-phone" || composition === "laptop-tablet-phone");
  const showPhone = Boolean(phone) && composition !== "dual-desktop";

  const primaryDevice =
    composition === "tablet-phone" && tablet ? (
      <TabletMockup screenshot={tablet} frameColour={frameColour} showCaption={false} />
    ) : usesBrowser ? (
      <BrowserMockup
        screenshot={primary}
        frameColour="light"
        priority={priority}
        enableLightbox={enableLightbox}
        showCaption={false}
      />
    ) : (
      <LaptopMockup
        screenshot={primary}
        frameColour={frameColour}
        priority={priority}
        enableLightbox={enableLightbox}
        showCaption={false}
      />
    );

  return (
    <div className={cn("dm-multi", className)} data-composition={composition}>
      <Reveal
        variant="slide-up"
        distance={laptopEntranceOffset}
        duration={entranceDuration}
        disabled={disableMotion}
        className="dm-multi-primary"
      >
        {primaryDevice}
      </Reveal>

      {composition === "dual-desktop" && secondary ? (
        <Reveal
          variant="slide-up"
          distance={laptopEntranceOffset}
          duration={entranceDuration}
          delay={phoneStagger}
          disabled={disableMotion}
          className="dm-multi-secondary"
        >
          <BrowserMockup
            screenshot={secondary}
            frameColour="light"
            enableLightbox={enableLightbox}
            showCaption={false}
          />
        </Reveal>
      ) : null}

      {showTablet && tablet && composition === "laptop-tablet-phone" ? (
        <Reveal
          variant="slide-up"
          distance={phoneEntranceOffset}
          duration={entranceDuration}
          delay={phoneStagger}
          disabled={disableMotion}
          className="dm-multi-tablet"
        >
          <TabletMockup
            screenshot={tablet}
            orientation="portrait"
            frameColour={frameColour}
            showCaption={false}
            bare
          />
        </Reveal>
      ) : null}

      {showPhone && phone ? (
        <Reveal
          variant="slide-up"
          distance={phoneEntranceOffset}
          duration={entranceDuration}
          delay={phoneStagger * 2}
          disabled={disableMotion}
          className="dm-multi-phone"
        >
          <PhoneMockup
            screen={phone}
            frameColour={frameColour}
            lightboxItems={enableLightbox ? [phone] : undefined}
          />
        </Reveal>
      ) : null}
    </div>
  );
}
