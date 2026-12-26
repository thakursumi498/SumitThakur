"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, ICON_STROKE_WIDTH, RotateCcw } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import type { ContactSubmissionErrorCode } from "@/types/contact";

export interface ContactErrorProps {
  code: ContactSubmissionErrorCode;
  message: string;
  verifiedEmail: string | null;
  onRetry?: () => void;
  onCopySummary?: () => Promise<boolean>;
}

const ERROR_TITLES: Readonly<Record<ContactSubmissionErrorCode, string>> = {
  validation_error: "Please review the highlighted fields",
  not_configured: contactConfig.form.boundaryNotice.title,
  rate_limited: "Too many submissions in a short time",
  network_error: "Connection interrupted",
  timeout: "Request timed out",
  server_error: "Unable to send your inquiry right now",
  unexpected_response: "Unexpected server response",
};

/**
 * Accessible actionable Error & Unconfigured Boundary Feedback Panel (Phase 7.2 Section 23).
 *
 * Clearly differentiates validation, rate limit, timeout, network, server, and unconfigured
 * backend states. Preserves typed user data and offers retry, copy-summary, and verified email
 * fallbacks without ever leaking internal stack traces or secrets.
 */
export function ContactError({
  code,
  message,
  verifiedEmail,
  onRetry,
  onCopySummary,
}: ContactErrorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Focus non-validation delivery notices so keyboard & screen-reader users hear them immediately
    if (code !== "validation_error") {
      containerRef.current?.focus();
    }
  }, [code, message]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (!onCopySummary) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const ok = await onCopySummary();
    if (ok) {
      setCopied(true);
      setCopyError(null);
      timerRef.current = window.setTimeout(() => setCopied(false), 3000);
    } else {
      setCopied(false);
      setCopyError("Clipboard access is unavailable in this browser context.");
    }
  };

  const canRetry =
    Boolean(onRetry) &&
    (code === "network_error" ||
      code === "timeout" ||
      code === "server_error" ||
      code === "rate_limited" ||
      code === "unexpected_response");

  const showCopySummary = Boolean(onCopySummary) && code !== "validation_error";

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role={code === "not_configured" ? "status" : "alert"}
      aria-live={code === "not_configured" ? "polite" : "assertive"}
      data-status={code === "not_configured" ? "not-configured" : "error"}
      data-error-code={code}
      className="ct-status-box"
    >
      <p className="ct-status-title">{ERROR_TITLES[code]}</p>
      <p className="ct-status-desc">{message}</p>

      {canRetry || showCopySummary || verifiedEmail ? (
        <div className="ct-status-actions">
          {canRetry ? (
            <button type="button" onClick={onRetry} className="ct-copy-btn">
              <RotateCcw
                className="h-3.5 w-3.5"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>{contactConfig.form.retryButtonLabel}</span>
            </button>
          ) : null}

          {showCopySummary ? (
            <button
              type="button"
              onClick={handleCopy}
              data-copied={copied ? "true" : undefined}
              className="ct-copy-btn"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              )}
              <span>
                {copied
                  ? contactConfig.form.boundaryNotice.copiedLabel
                  : contactConfig.form.boundaryNotice.copyActionLabel}
              </span>
            </button>
          ) : null}

          {verifiedEmail ? (
            <a
              href={`mailto:${verifiedEmail}`}
              className="ct-detail-link ds-link-underline text-sm"
            >
              Email {verifiedEmail} directly
            </a>
          ) : null}

          {copyError ? <p className="text-xs text-amber-200/90">{copyError}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
