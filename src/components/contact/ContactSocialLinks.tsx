import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import type { VerifiedSocialLink } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface ContactSocialLinksProps {
  socials: readonly VerifiedSocialLink[];
  heading?: string;
  className?: string;
}

/**
 * Verified editorial social links list (Phase 7.1 Section 14).
 * Renders strictly configured & verified external profiles with editorial underline styling,
 * subtle external arrows, and secure `noopener noreferrer` links. Returns `null` when none exist.
 */
export function ContactSocialLinks({
  socials,
  heading = contactConfig.detailsPanel.socialsHeading,
  className,
}: ContactSocialLinksProps) {
  if (socials.length === 0) {
    return null;
  }

  return (
    <div data-contact-socials="" className={cn("ct-details-group", className)}>
      <h3 className="ct-meta-label">{heading}</h3>
      <ul role="list" className="ct-social-list">
        {socials.map((profile) => (
          <li key={profile.id}>
            <a
              href={profile.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${profile.label} (opens in a new tab)`}
              className="ct-social-link ds-link-underline"
            >
              <span>{profile.label}</span>
              <ArrowUpRight
                className="ct-social-arrow h-4 w-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
