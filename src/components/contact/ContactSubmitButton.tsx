"use client";

import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { ICON_STROKE_WIDTH, Loader2 } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import type { ContactSubmissionErrorCode, ContactSubmissionStatus } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface ContactSubmitButtonProps {
  status: ContactSubmissionStatus;
  errorCode?: ContactSubmissionErrorCode | null;
  disabled?: boolean;
  label?: string;
  className?: string;
}

/**
 * Signature oversized Electric Blue (`#455CE9`) circular magnetic submit button
 * (Phase 7.1–7.2 Sections 12 & 21).
 *
 * Dynamic states:
 * - Default: `"Send inquiry"`
 * - Validating / Submitting: `"Sending..."` with accessible spinner & disabled lock
 * - Confirmed backend success: `"Message sent"`
 * - Recoverable delivery error: `"Try again"`
 */
export function ContactSubmitButton({
  status,
  errorCode = null,
  disabled = false,
  label = contactConfig.form.submitLabel,
  className,
}: ContactSubmitButtonProps) {
  const isBusy = status === "validating" || status === "submitting";
  const effectiveDisabled = disabled || isBusy;

  const isRecoverableError =
    status === "error" &&
    errorCode !== null &&
    errorCode !== "validation_error" &&
    errorCode !== "not_configured";

  const displayLabel = isBusy
    ? contactConfig.form.submittingLabel
    : status === "success"
      ? contactConfig.form.successButtonLabel
      : isRecoverableError
        ? contactConfig.form.retryButtonLabel
        : label;

  return (
    <div
      data-contact-submit=""
      data-submit-state={status}
      className={cn("ct-submit-slot", className)}
    >
      <CircularMagneticButton
        type="submit"
        variant="blue"
        size="lg"
        disabled={effectiveDisabled}
        ariaBusy={isBusy}
        ariaLabel={isBusy ? "Sending your inquiry" : displayLabel}
        className="ct-submit-btn"
      >
        <span className="inline-flex items-center justify-center gap-2 text-center leading-tight">
          {isBusy ? (
            <Loader2
              className="h-4 w-4 animate-spin"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          ) : null}
          <span>{displayLabel}</span>
        </span>
      </CircularMagneticButton>
    </div>
  );
}
