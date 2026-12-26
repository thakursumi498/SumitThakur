"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { forwardRef, type MouseEvent } from "react";
import { CommandPaletteTrigger, MotionPreference } from "@/components/interactions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui";
import { menuPrimaryNavigationItems, menuSecondaryNavigationItems } from "@/config/navigation";
import { isRouteHrefActive } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { NavigationCurve } from "./NavigationCurve";
import { HamburgerIcon } from "./HamburgerIcon";
import { useNavigationContext } from "./NavigationProvider";
import { NavigationSocials } from "./NavigationSocials";

export interface NavigationPanelProps {
  curvePathRef: React.RefObject<SVGPathElement | null>;
  className?: string;
}

/**
 * Full-height dark charcoal editorial navigation panel (`#1C1D20`).
 * Contains:
 * - "NAVIGATION" eyebrow + subtle hairline divider
 * - Oversized primary route links (Home, Work, About, Experience, Services, Contact)
 * - Active route dot indicator & directional hover slide
 * - Secondary Resume route link
 * - Divider + verified Socials / Location metadata
 */
export const NavigationPanel = forwardRef<HTMLDivElement, NavigationPanelProps>(
  function NavigationPanel({ curvePathRef, className }, ref) {
    const pathname = usePathname();
    const { controlsId, navigateTo, closeMenu, pendingHref } = useNavigationContext();

    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      // Allow browser default behavior for modified clicks (new tab / window)
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      navigateTo(href);
    };

    return (
      <div
        ref={ref}
        id={controlsId}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        tabIndex={-1}
        data-nav-panel=""
        className={cn("nav-panel-frame focus:outline-none", className)}
      >
        <NavigationCurve ref={curvePathRef} />

        {/* Single authoritative visible Close button strictly inside role="dialog" aria-modal="true" */}
        <button
          type="button"
          onClick={() => closeMenu({ restoreFocus: true })}
          aria-label="Close navigation"
          data-nav-drawer-close=""
          className="nav-floating-trigger nav-drawer-close-btn h-14 w-14 md:h-[4.25rem] md:w-[4.25rem] lg:h-[5.125rem] lg:w-[5.125rem] 2xl:h-[5.75rem] 2xl:w-[5.75rem]"
          data-menu-open="true"
        >
          <span className="relative z-10 inline-flex items-center justify-center">
            <HamburgerIcon isOpen={true} />
          </span>
        </button>

        <div data-lenis-prevent="" className="nav-panel-scroll">
          {/* Top section: Eyebrow + oversized primary editorial route links */}
          <div>
            <p
              data-nav-eyebrow=""
              className="type-meta text-[var(--color-muted-light-text)] uppercase"
            >
              Navigation
            </p>
            <div
              data-nav-divider=""
              aria-hidden="true"
              className="mt-4 h-px w-full bg-[var(--color-dark-border)]"
            />

            <nav aria-label="Full site navigation" className="mt-6 sm:mt-8">
              <ul className="space-y-1 sm:space-y-2">
                {menuPrimaryNavigationItems.map((item) => {
                  const active = isRouteHrefActive(pathname, item.href);
                  const isPending = pendingHref === item.href;

                  return (
                    <li key={item.id} data-nav-link-item="">
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={(event) => handleLinkClick(event, item.href)}
                        aria-current={active ? "page" : undefined}
                        data-active={active ? "true" : "false"}
                        data-pending={isPending ? "true" : "false"}
                        className="nav-drawer-link group"
                      >
                        <span aria-hidden="true" className="nav-drawer-link-dot" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Secondary link (Resume) kept cleanly subordinate */}
            {menuSecondaryNavigationItems.length > 0 ? (
              <div data-nav-secondary="" className="mt-6 flex flex-wrap items-center gap-6 sm:mt-8">
                {menuSecondaryNavigationItems.map((item) => {
                  const active = isRouteHrefActive(pathname, item.href);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      prefetch={false}
                      onClick={(event) => handleLinkClick(event, item.href)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "ds-link-underline type-body-sm inline-flex min-h-10 items-center gap-1.5 transition-colors duration-200",
                        active
                          ? "text-[var(--color-white)]"
                          : "text-[var(--color-muted-light-text)] hover:text-[var(--color-white)]"
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Bottom section: Hairline divider + Quick Utilities + Verified Socials / Location */}
          <div className="nav-panel-footer mt-10 pt-6 sm:mt-12">
            <div
              data-nav-divider=""
              aria-hidden="true"
              className="mb-6 h-px w-full bg-[var(--color-dark-border)]"
            />
            <div className="mb-6 flex flex-wrap items-center gap-2.5">
              <CommandPaletteTrigger tone="dark" label="Quick jump" />
              <MotionPreference tone="dark" />
            </div>
            <NavigationSocials />
          </div>
        </div>
      </div>
    );
  }
);
