"use client";

import { LocalTime } from "@/components/shared/LocalTime";

export interface FooterLocalTimeProps {
  timeZone: string;
  locationDisplay?: string | null;
}

/**
 * Reuses the singleton-clock `<LocalTime />` component inside Global Footer
 * (Phase 7.5 Section 12). Defaults to `Asia/Kolkata` (`IST`).
 */
export function FooterLocalTime({ timeZone, locationDisplay }: FooterLocalTimeProps) {
  return (
    <div data-footer-local-time="" className="gf-meta-cluster">
      {locationDisplay ? (
        <div className="gf-meta-block">
          <span className="gf-meta-label">Location</span>
          <span className="gf-meta-value">{locationDisplay}</span>
        </div>
      ) : null}

      <LocalTime
        timeZone={timeZone}
        label="Local Time"
        className="gf-meta-block"
        labelClassName="gf-meta-label"
        timeClassName="gf-meta-value"
      />
    </div>
  );
}
