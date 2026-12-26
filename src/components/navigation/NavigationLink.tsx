"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import { isRouteHrefActive } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { ActiveRouteIndicator } from "./ActiveRouteIndicator";

export interface NavigationLinkProps {
  href: string;
  children: ReactNode;
  variant?: "dot" | "underline" | "directional" | "plain";
  exact?: boolean;
  /** Optional override for static dev-playground specimens */
  activeOverride?: boolean;
  /** Enables restrained subtle magnetic pull on fine-pointer desktops (default: true). */
  magnetic?: boolean;
  /** Optional destination title displayed on the curved SVG page transition curtain. */
  transitionTitle?: string;
  onClick?: () => void;
  className?: string;
}

/**
 * Active-route-aware editorial navigation link integrated with TransitionLink
 * and subtle GSAP magnetic attraction. Correctly activates nested routes (e.g. /work/staffsphere -> Work).
 */
export function NavigationLink({
  href,
  children,
  variant = "dot",
  exact = false,
  activeOverride,
  magnetic = true,
  transitionTitle,
  onClick,
  className,
}: NavigationLinkProps) {
  const pathname = usePathname();
  const computedActive = exact ? pathname === href : isRouteHrefActive(pathname, href);
  const isActive = activeOverride ?? computedActive;

  const link = (
    <TransitionLink
      href={href}
      transitionTitle={transitionTitle}
      onClick={onClick}
      data-active={isActive || undefined}
      data-magnetic-target=""
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group/link type-nav transition-editorial relative inline-flex items-center gap-1.5 text-[var(--color-text-primary)] hover:text-[var(--color-accent-text)]",
        variant === "underline" ? "ds-link-underline pb-0.5" : undefined,
        variant === "directional" ? "ds-link-underline-directional pb-0.5" : undefined,
        className
      )}
    >
      <span data-magnetic-inner="">{children}</span>
      {variant === "dot" ? <ActiveRouteIndicator active={isActive} placement="under" /> : null}
    </TransitionLink>
  );

  if (!magnetic) {
    return link;
  }

  return <Magnetic preset="subtle">{link}</Magnetic>;
}
