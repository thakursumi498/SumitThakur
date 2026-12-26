"use client";

import type { Ref } from "react";
import {
  SignatureFlourish,
  useSignatureEasterEgg,
} from "@/components/interactions/SignatureInteraction";
import { TransitionLink } from "@/components/transitions";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export interface BrandSignatureProps {
  ref?: Ref<HTMLAnchorElement>;
  /** "code" defaults to "© Code by Sumit" (swaps to "© Sumit Thakur" on hover); "name" stays "© Sumit Thakur". */
  variant?: "code" | "name";
  /** Disable hover swap animation (useful for compact static utility strips). */
  disableHoverSwap?: boolean;
  className?: string;
}

/**
 * Original minimal monochromatic personal brand signature inspired by Dennis Snellenberg.
 * Navigates to `/` via `TransitionLink` and smoothly masks "© Code by Sumit" -> "© Sumit Thakur"
 * on desktop fine-pointer hover/focus without shifting surrounding elements or duplicating screen-reader text.
 */
export function BrandSignature({
  ref,
  variant = "code",
  disableHoverSwap = false,
  className,
}: BrandSignatureProps) {
  const primaryLabel = variant === "code" ? siteConfig.brandSignature : siteConfig.brandMark;
  const hoverLabel = variant === "code" ? siteConfig.brandMark : siteConfig.brandSignature;
  const enableSwap = !disableHoverSwap && variant === "code";
  const { isSignatureActive, registerWordmarkClick } = useSignatureEasterEgg();

  return (
    <TransitionLink
      ref={ref}
      href="/"
      onClick={registerWordmarkClick}
      aria-label={`${primaryLabel} — Home`}
      data-brand-signature=""
      data-magnetic-target=""
      className={cn(
        "ds-brand-signature type-nav transition-editorial inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]",
        className
      )}
    >
      <span aria-hidden="true" className="ds-brand-copy inline-block text-[0.95em]">
        &copy;
      </span>
      {enableSwap ? (
        <span data-magnetic-inner="" className="ds-brand-swap-mask">
          <span className="ds-brand-swap-primary">{primaryLabel}</span>
          <span aria-hidden="true" className="ds-brand-swap-hover">
            {hoverLabel}
          </span>
        </span>
      ) : (
        <span data-magnetic-inner="" className="ds-brand-text inline-block">
          {primaryLabel}
        </span>
      )}
      <SignatureFlourish active={isSignatureActive} />
    </TransitionLink>
  );
}
