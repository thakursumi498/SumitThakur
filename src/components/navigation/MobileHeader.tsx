"use client";

import { Container } from "@/components/layout/Container";
import type { NavigationAppearance } from "@/types/navigation";
import { cn } from "@/lib/utils";
import { BrandSignature } from "./BrandSignature";
import { HamburgerIcon } from "./HamburgerIcon";
import { useNavigationContext } from "./NavigationProvider";

export interface MobileHeaderProps {
  appearanceOverride?: NavigationAppearance;
  className?: string;
}

/**
 * Minimal mobile header (< 768px):
 * Left: "© Code by Sumit"
 * Right: Minimal circular hamburger trigger opening the fullscreen navigation overlay.
 */
export function MobileHeader({ appearanceOverride, className }: MobileHeaderProps) {
  const { appearance, isOpen, controlsId, toggleMenu } = useNavigationContext();
  const resolvedAppearance = appearanceOverride ?? appearance;

  return (
    <header
      data-nav-header="mobile"
      data-nav-appearance={resolvedAppearance}
      className={cn("nav-header-bar md:hidden", className)}
    >
      <Container className="flex items-center justify-between pt-5 pb-3">
        <BrandSignature variant="code" disableHoverSwap />

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={controlsId}
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          data-mobile-menu-trigger=""
          onClick={(e) => toggleMenu(e.currentTarget)}
          className="nav-floating-trigger h-12 w-12"
          data-menu-open={isOpen ? "true" : "false"}
        >
          <HamburgerIcon isOpen={isOpen} />
        </button>
      </Container>
    </header>
  );
}
