"use client";

import type { ReactNode } from "react";
import { TransitionLink } from "@/components/transitions";
import { cn } from "@/lib/utils";
import { AnimatedArrow } from "./AnimatedArrow";

export type AnimatedLinkVariant = "left-to-right" | "center-expand" | "active-bar";

export interface AnimatedLinkProps {
  href: string;
  children: ReactNode;
  variant?: AnimatedLinkVariant;
  /** Keep a subtle baseline underline visible without hover (recommended for prose links) */
  persistentUnderline?: boolean;
  /** Mark active navigation state */
  active?: boolean;
  /** Render diagonal-swap directional arrow beside the label */
  showArrow?: boolean;
  /** Open in new tab safely (`rel="noopener noreferrer"`) */
  external?: boolean;
  transitionTitle?: string;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Refined editorial text link with consistent underline microinteractions (Phase 8.4 Section 07).
 */
export function AnimatedLink({
  href,
  children,
  variant = "left-to-right",
  persistentUnderline = false,
  active = false,
  showArrow = false,
  external = false,
  transitionTitle,
  disableTransition = false,
  className,
}: AnimatedLinkProps) {
  const classes = cn(
    "mi-link mi-arrow-trigger",
    persistentUnderline && "mi-link--persistent",
    active && "mi-link--active",
    className
  );

  const content = (
    <>
      <span className="mi-link-label">{children}</span>
      {showArrow ? <AnimatedArrow variant="diagonal-swap" sizeClassName="h-3.5 w-3.5" /> : null}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-animated-link={variant}
        data-cursor="external"
        className={classes}
      >
        {content}
      </a>
    );
  }

  return (
    <TransitionLink
      href={href}
      transitionTitle={transitionTitle}
      disableTransition={disableTransition}
      aria-current={active ? "page" : undefined}
      data-animated-link={variant}
      className={classes}
    >
      {content}
    </TransitionLink>
  );
}
