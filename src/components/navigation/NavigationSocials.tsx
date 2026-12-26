"use client";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export interface NavigationSocialsProps {
  className?: string;
}

/**
 * Verified social links and location metadata inside the navigation drawer (Prompt 10 Section 16).
 *
 * Strictly enforces the zero-fabrication rule:
 * - Only renders social profiles marked `status: "verified"` with a non-null `href`.
 * - Only renders public email if marked `status: "verified"` with a non-null `value`.
 * - Cleanly omits unverified draft profiles so no broken links or invented handles ever appear.
 */
export function NavigationSocials({ className }: NavigationSocialsProps) {
  const verifiedSocials = siteConfig.socials.filter(
    (item): item is typeof item & { href: string } =>
      item.status === "verified" && Boolean(item.href)
  );
  const verifiedEmail =
    siteConfig.contact.email.status === "verified" ? siteConfig.contact.email.value : null;
  const hasVerifiedChannels = verifiedSocials.length > 0 || Boolean(verifiedEmail);

  return (
    <div data-nav-secondary="" className={cn("space-y-4", className)}>
      {hasVerifiedChannels ? (
        <>
          <p className="type-meta text-[var(--color-muted-light-text)] uppercase">Socials</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {verifiedSocials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link-underline type-body-sm inline-flex items-center py-1 text-[var(--color-white)] transition-colors duration-200 hover:text-[var(--color-muted-light-text)]"
                >
                  {social.label}
                </a>
              </li>
            ))}
            {verifiedEmail ? (
              <li>
                <a
                  href={`mailto:${verifiedEmail}`}
                  className="ds-link-underline type-body-sm inline-flex items-center py-1 text-[var(--color-white)] transition-colors duration-200 hover:text-[var(--color-muted-light-text)]"
                >
                  Email
                </a>
              </li>
            ) : null}
          </ul>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          <div>
            <p className="type-meta text-[var(--color-muted-light-text)] uppercase">Location</p>
            <p className="type-body-sm mt-1.5 text-[var(--color-white)]">
              {siteConfig.location.display}
            </p>
          </div>
          <div>
            <p className="type-meta text-[var(--color-muted-light-text)] uppercase">Focus</p>
            <p className="type-body-sm mt-1.5 text-[var(--color-muted-light-text)]">
              {siteConfig.primaryRole}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
