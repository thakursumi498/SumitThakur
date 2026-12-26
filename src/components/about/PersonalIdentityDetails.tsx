import type { RefObject } from "react";
import type { IdentityDetailItem } from "@/types/profile";
import { cn } from "@/lib/utils";

export interface PersonalIdentityDetailsProps {
  detailsRef?: RefObject<HTMLDivElement | null>;
  items: readonly IdentityDetailItem[];
  className?: string;
}

/**
 * Minimal verified identity detail rail (Prompt 21 Section 35).
 * Displays ONLY owner-verified public fields (e.g., Location, Focus).
 * Never exposes private addresses, age, date of birth, or unverified availability.
 */
export function PersonalIdentityDetails({
  detailsRef,
  items,
  className,
}: PersonalIdentityDetailsProps) {
  const verifiedItems = items.filter(
    (item) => item.status === "verified" && item.value.trim().length > 0
  );

  if (verifiedItems.length === 0) {
    return null;
  }

  return (
    <div
      ref={detailsRef}
      data-about-identity-details=""
      className={cn("about-identity-rail", className)}
    >
      <dl className="about-identity-list">
        {verifiedItems.map((item) => (
          <div key={item.id} className="about-identity-item">
            <dt className="about-identity-label">{item.label}</dt>
            <dd className="about-identity-value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
