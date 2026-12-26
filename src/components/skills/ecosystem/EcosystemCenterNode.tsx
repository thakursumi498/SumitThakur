"use client";

import { ecosystemConfig } from "@/config/ecosystem";
import { cn } from "@/lib/utils";

export interface EcosystemCenterNodeProps {
  /** Overrides central label when Project or Capability focus is active */
  focusLabel?: string | null;
  focusEyebrow?: string | null;
  hasActiveFocus?: boolean;
  onResetFocus: () => void;
  className?: string;
}

/**
 * Central Engineering Identity Node (Prompt 27 Sections 15–16).
 *
 * Interactive native `<button>` that resets active node/project/capability focus
 * back to the complete ecosystem overview. Restrained solid Electric Blue / Charcoal
 * styling with zero pulsing or glowing loops.
 */
export function EcosystemCenterNode({
  focusLabel,
  focusEyebrow,
  hasActiveFocus = false,
  onResetFocus,
  className,
}: EcosystemCenterNodeProps) {
  const title = focusLabel || ecosystemConfig.centerNode.label;
  const eyebrow = focusEyebrow || ecosystemConfig.centerNode.shortMonogram;

  return (
    <button
      type="button"
      onClick={onResetFocus}
      data-ecosystem-center=""
      data-focus-active={hasActiveFocus ? "true" : "false"}
      className={cn("eco-center-node", className)}
    >
      <span className="eco-center-eyebrow" aria-hidden="true">
        {eyebrow}
      </span>
      <span className="eco-center-label">{title}</span>
      <span className="sr-only">
        {hasActiveFocus
          ? " — Reset ecosystem focus to complete overview"
          : " — Engineering ecosystem center"}
      </span>
    </button>
  );
}
