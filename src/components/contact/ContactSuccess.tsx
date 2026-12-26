"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, Check, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";

export interface ContactSuccessProps {
  inquiryId?: string | null;
  message?: string | null;
  onSendAnother: () => void;
}

/**
 * Confirmed backend acceptance view (Phases 7.2–7.3).
 *
 * Rendered STRICTLY after the server confirms provider acceptance (`success: true`).
 * Never promises an unconfigured response time and never simulates delivery on frontend validation.
 */
export function ContactSuccess({ inquiryId, message, onSendAnother }: ContactSuccessProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const shouldAnimate = !isReducedMotion && motionProfile !== "reduced";

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  useGSAP(
    () => {
      const el = panelRef.current;
      if (!el || !shouldAnimate) return;
      ensureGsapRegistered();
      gsap.from(el, {
        opacity: 0,
        y: 16,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: panelRef, dependencies: [shouldAnimate], revertOnUpdate: true }
  );

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
      data-contact-success=""
      className="ct-success-panel"
    >
      <div className="ct-success-badge" aria-hidden="true">
        <Check className="h-5 w-5" strokeWidth={2} />
      </div>

      <h2 className="ct-success-heading">{contactConfig.form.success.headline}</h2>
      <p className="ct-success-desc">{message || contactConfig.form.success.description}</p>
      {inquiryId ? <p className="ct-meta-label mt-3">Reference: {inquiryId}</p> : null}

      <div className="ct-success-actions">
        <button type="button" onClick={onSendAnother} className="ct-copy-btn">
          {contactConfig.form.success.sendAnotherLabel}
        </button>

        <TransitionLink
          href="/"
          transitionTitle="Home"
          className="ct-footer-link ds-link-underline"
        >
          <span>{contactConfig.form.success.homeLabel}</span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0"
            strokeWidth={ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </TransitionLink>
      </div>
    </div>
  );
}
