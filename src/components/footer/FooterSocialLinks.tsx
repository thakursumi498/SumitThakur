import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { VerifiedSocialLink } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface FooterSocialLinksProps {
  socials: readonly VerifiedSocialLink[];
  className?: string;
}

/**
 * Verified social profile links for Global Footer (Phase 7.5 Section 11).
 * Strictly omits unconfigured platforms — returns `null` when zero verified URLs exist.
 */
export function FooterSocialLinks({ socials, className }: FooterSocialLinksProps) {
  if (socials.length === 0) return null;

  return (
    <div data-footer-socials="" className={cn("gf-socials", className)}>
      <p className="gf-meta-label mb-3">Socials</p>
      <ul role="list" className="gf-socials-list">
        {socials.map((social) => (
          <li key={social.id}>
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="gf-social-link ds-link-underline"
            >
              <span>{social.label}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0"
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
