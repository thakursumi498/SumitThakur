"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import { buildSafeTelHref } from "@/lib/footer/selectors";
import { copyTextToClipboard, showToast } from "@/lib/interactions";
import type { VerifiedContactDetails, VerifiedSocialLink } from "@/types/contact";
import { ContactAvailability } from "./ContactAvailability";
import { ContactLocalTime } from "./ContactLocalTime";
import { ContactSocialLinks } from "./ContactSocialLinks";

export interface ContactDetailsProps {
  details: VerifiedContactDetails;
  socials: readonly VerifiedSocialLink[];
}

type CopyTarget = "email" | "phone";

/**
 * Right-column verified Contact Information panel (Phase 7.1 Sections 13–16).
 *
 * - Strictly renders owner-verified information only (never fabricates emails, phone numbers,
 *   social URLs, or availability claims).
 * - Provides native `mailto:` / `tel:` links paired with accessible copy-to-clipboard actions
 *   and graceful error feedback when clipboard access is unavailable.
 * - Includes live `Asia/Kolkata` local time via the reusable `ContactLocalTime` component.
 */
export function ContactDetails({ details, socials }: ContactDetailsProps) {
  const [copiedTarget, setCopiedTarget] = useState<CopyTarget | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string>("");
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (target: CopyTarget, value: string, label: string) => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedTarget(target);
      setCopyFeedback(`${label} copied to clipboard.`);
      showToast({
        kind: "success",
        title: `${label} copied`,
        description: value,
      });
    } else {
      setCopiedTarget(null);
      setCopyFeedback(`Unable to access clipboard. Please copy ${value} manually.`);
      showToast({
        kind: "error",
        title: `Could not copy ${label.toLowerCase()}`,
        description: "Clipboard permission unavailable — please copy manually.",
      });
    }

    resetTimerRef.current = window.setTimeout(() => {
      setCopiedTarget(null);
      setCopyFeedback("");
    }, 3200);
  };

  const hasDirectChannels = Boolean(details.email || details.phone);
  const hasAnyVerifiedExternal = hasDirectChannels || socials.length > 0;

  return (
    <aside
      aria-label="Direct contact information"
      data-contact-details=""
      className="ct-details-panel"
    >
      {/* Direct Verified Channels (Email / Phone) */}
      {hasDirectChannels ? (
        <div className="ct-details-group">
          <h2 className="ct-meta-label">{contactConfig.detailsPanel.contactHeading}</h2>

          {details.email ? (
            <div className="ct-detail-row">
              <a href={`mailto:${details.email}`} className="ct-detail-link ds-link-underline">
                {details.email}
              </a>
              <button
                type="button"
                className="ct-copy-btn"
                data-copied={copiedTarget === "email" ? "true" : undefined}
                aria-label={`Copy email address ${details.email}`}
                onClick={() => handleCopy("email", details.email!, "Email address")}
              >
                {copiedTarget === "email" ? (
                  <Check
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                ) : (
                  <Copy
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                )}
                <span>{copiedTarget === "email" ? "Copied" : "Copy"}</span>
              </button>
            </div>
          ) : null}

          {details.phone && buildSafeTelHref(details.phone) ? (
            <div className="ct-detail-row">
              <a
                href={buildSafeTelHref(details.phone) as string}
                className="ct-detail-link ds-link-underline"
              >
                {details.phone}
              </a>
              <button
                type="button"
                className="ct-copy-btn"
                data-copied={copiedTarget === "phone" ? "true" : undefined}
                aria-label={`Copy phone number ${details.phone}`}
                onClick={() => handleCopy("phone", details.phone!, "Phone number")}
              >
                {copiedTarget === "phone" ? (
                  <Check
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                ) : (
                  <Copy
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                )}
                <span>{copiedTarget === "phone" ? "Copied" : "Copy"}</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Verified Location & Live Local Time */}
      <div className="ct-details-group">
        <h2 className="ct-meta-label">{contactConfig.detailsPanel.locationHeading}</h2>
        {details.locationDisplay ? (
          <p className="ct-detail-value">{details.locationDisplay}</p>
        ) : null}
        <ContactLocalTime timeZone={details.timezone} />
        {details.responseTime ? <p className="ct-detail-note">{details.responseTime}</p> : null}
      </div>

      {/* Optional Verified Availability */}
      {details.availabilityStatus !== "hidden" && details.availabilityStatus !== "unconfigured" ? (
        <div className="ct-details-group">
          <h2 className="ct-meta-label">Availability</h2>
          <ContactAvailability
            status={details.availabilityStatus}
            label={details.availabilityLabel}
          />
        </div>
      ) : null}

      {/* Verified Social Profiles */}
      <ContactSocialLinks socials={socials} />

      {/* Calm, Honest Note when Private Direct Channels Are Pending Verification */}
      {!hasAnyVerifiedExternal ? (
        <div className="ct-details-group">
          <h2 className="ct-meta-label">Direct Channels</h2>
          <p className="ct-detail-note">{contactConfig.detailsPanel.unconfiguredNotice}</p>
        </div>
      ) : null}

      {/* Accessible Polite Announcement Region for Clipboard Actions */}
      <p role="status" aria-live="polite" className="sr-only">
        {copyFeedback}
      </p>
      {copyFeedback && copiedTarget === null ? (
        <p role="status" className="ct-detail-note text-amber-200/90">
          {copyFeedback}
        </p>
      ) : null}
    </aside>
  );
}
