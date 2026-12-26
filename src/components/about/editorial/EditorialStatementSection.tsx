"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { PersonalWordmark } from "@/components/about/PersonalWordmark";
import { createPersonalStatementEmphasis, waitForFontsReady } from "@/lib/animations";
import type { BiographyStatement } from "@/types/biography";
import { cn } from "@/lib/utils";

export interface EditorialStatementSectionProps {
  statement: BiographyStatement | null;
  disableMotion?: boolean;
  className?: string;
}

/**
 * Full-bleed Dark Charcoal (`#1C1D20`) editorial statement section (Prompt 22 Sections 37–40).
 *
 * Uses `StatementSection -> StatementReveal -> StatementEmphasis -> StatementText` with
 * WCAG-safe line emphasis (`#A4A7AD` [7.1:1] -> `#FFFFFF` [16.9:1]) — zero pinning,
 * zero duplicate screen-reader text, instant full contrast under reduced motion or no-JS.
 */
export function EditorialStatementSection({
  statement,
  disableMotion = false,
  className,
}: EditorialStatementSectionProps) {
  const statementRef = useRef<HTMLParagraphElement | null>(null);
  const { motionProfile, isReducedMotion } = useAnimationContext();

  const isApproved = Boolean(
    statement && statement.approvedForPublication && statement.text.trim()
  );
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";

  useEffect(() => {
    const el = statementRef.current;
    if (!el || !isApproved || !statement || effectiveReduced) {
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !el.isConnected) return;
      try {
        cleanup = createPersonalStatementEmphasis(el, {
          theme: "dark",
          enableScrollEmphasis: statement.enableScrollEmphasis ?? true,
          simplified: isSimplified,
        });
      } catch {
        // Fail-open: crisp white text stays 100% readable
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      cleanup = null;
    };
  }, [isApproved, statement, effectiveReduced, isSimplified]);

  if (!isApproved || !statement) {
    return null;
  }

  return (
    <section
      data-surface="dark"
      data-bio-dark-statement={statement.id}
      aria-label={statement.eyebrow ?? "Personal editorial statement"}
      className={cn("bio-dark-band", className)}
    >
      <div className="bio-container">
        {statement.eyebrow ? <p className="bio-eyebrow mb-6">{statement.eyebrow}</p> : null}

        <div data-statement-emphasis="">
          <p ref={statementRef} className="bio-statement-text">
            {statement.text}
          </p>
        </div>

        {statement.supportingNote ? (
          <p className="bio-statement-note">{statement.supportingNote}</p>
        ) : null}

        {statement.showWordmark ? (
          <div className="mt-10">
            <PersonalWordmark decorative />
          </div>
        ) : null}
      </div>
    </section>
  );
}
