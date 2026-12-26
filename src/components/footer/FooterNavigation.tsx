"use client";

import { usePathname } from "next/navigation";
import { TransitionLink } from "@/components/transitions";
import type { FooterNavLink } from "@/types/footer";
import { cn } from "@/lib/utils";

export interface FooterNavigationProps {
  links: readonly FooterNavLink[];
  omitContact?: boolean;
  className?: string;
}

/**
 * Concise global footer route navigation (Phase 7.5 Section 10 & 24).
 *
 * Uses `TransitionLink` so navigating from the bottom of long pages or case studies
 * preserves route transitions, resets scroll cleanly, and highlights the current route.
 */
export function FooterNavigation({ links, omitContact = false, className }: FooterNavigationProps) {
  const pathname = usePathname() || "/";
  const visibleLinks = omitContact ? links.filter((item) => item.id !== "contact") : links;

  if (visibleLinks.length === 0) return null;

  return (
    <nav
      aria-label="Footer navigation"
      data-footer-navigation=""
      className={cn("gf-nav", className)}
    >
      <p className="gf-meta-label mb-3">Navigation</p>
      <ul role="list" className="gf-nav-list">
        {visibleLinks.map((item) => {
          const isCurrent =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.id}>
              <TransitionLink
                href={item.href}
                prefetch={false}
                transitionTitle={item.transitionTitle}
                aria-current={isCurrent ? "page" : undefined}
                className={cn("gf-nav-link ds-link-underline", isCurrent && "gf-nav-link--active")}
              >
                {item.label}
              </TransitionLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
