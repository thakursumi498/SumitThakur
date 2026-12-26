"use client";

import { Container } from "@/components/layout/Container";
import { Magnetic } from "@/components/interactions/Magnetic";
import { headerNavigationItems } from "@/config/navigation";
import type { NavigationAppearance } from "@/types/navigation";
import { cn } from "@/lib/utils";
import { BrandSignature } from "./BrandSignature";
import { NavigationLink } from "./NavigationLink";
import { useNavigationContext } from "./NavigationProvider";

export interface DesktopHeaderProps {
  /** Override appearance when rendering static specimen previews in /design-system */
  appearanceOverride?: NavigationAppearance;
  /** Render in static flow instead of absolute positioning (for dev previews) */
  position?: "absolute" | "static";
  className?: string;
}

/**
 * Minimal editorial desktop header inspired by Dennis Snellenberg.
 * Left: "© Code by Sumit" (swaps to "© Sumit Thakur" on hover via TransitionLink).
 * Right: Work, About, Contact — zero borders, zero glassmorphism, zero SaaS navbar bloat.
 */
export function DesktopHeader({
  appearanceOverride,
  position = "absolute",
  className,
}: DesktopHeaderProps) {
  const { appearance: contextAppearance } = useNavigationContext();
  const resolvedAppearance = appearanceOverride ?? contextAppearance;

  return (
    <header
      data-nav-header="desktop"
      data-nav-appearance={resolvedAppearance}
      className={cn(
        position === "absolute" ? "nav-header-bar hidden md:block" : "relative w-full",
        position === "static" &&
          (resolvedAppearance === "light"
            ? "bg-[var(--color-white)] text-[var(--color-charcoal)]"
            : "bg-[var(--color-charcoal)] text-[var(--color-white)]"),
        className
      )}
    >
      <Container className="flex items-center justify-between pt-8 pb-4 lg:pt-10">
        <Magnetic preset="subtle">
          <BrandSignature variant="code" />
        </Magnetic>

        <nav aria-label="Primary navigation">
          <ul className="flex items-center gap-x-9 lg:gap-x-11">
            {headerNavigationItems.map((item) => (
              <li key={item.id}>
                <NavigationLink href={item.href} variant="dot" transitionTitle={item.label}>
                  {item.label}
                </NavigationLink>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
