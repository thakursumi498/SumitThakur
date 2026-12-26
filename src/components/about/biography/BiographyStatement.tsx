"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { createPersonalStatementEmphasis, waitForFontsReady } from "@/lib/animations";
import type { BiographyStatement as BiographyStatementModel } from "@/types/biography";
import { cn } from "@/lib/utils";

export interface BiographyStatementProps {
  statement: BiographyStatementModel | null;
  disableMotion?: boolean;
  className?: string;
}

/**
 * Inline oversized personal editorial statement (Variant E, Prompt 22 Section 37 & 39).
 * Preserves WCAG AA/AAA readability in every scroll state and settles immediately
 * under reduced motion or with JavaScript disabled.
 */
export function BiographyStatement({
  statement,
  disableMotion = false,
  className,
}: BiographyStatementProps) {
  const textRef = useRef<HTMLParagraphElement | null>(null);
  const { motionProfile, isReducedMotion } = useAnimationContext();

  const isApproved = Boolean(
    statement && statement.approvedForPublication && statement.text.trim()
  );
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";

  useEffect(() => {
    const el = textRef.current;
    if (!el || !isApproved || !statement || effectiveReduced) {
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !el.isConnected) return;
      try {
        cleanup = createPersonalStatementEmphasis(el, {
          theme: statement.theme ?? "light",
          enableScrollEmphasis: statement.enableScrollEmphasis ?? true,
          simplified: isSimplified,
        });
      } catch {
        // Fail-open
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
    <div data-bio-statement={statement.id} className={cn("bio-statement-inline", className)}>
      {statement.eyebrow ? <p className="bio-eyebrow mb-4">{statement.eyebrow}</p> : null}
      <p ref={textRef} className="bio-statement-text">
        {statement.text}
      </p>
      {statement.supportingNote ? (
        <p className="bio-statement-note">{statement.supportingNote}</p>
      ) : null}
    </div>
  );
}
