"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/transitions";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ICON_STROKE_WIDTH,
  LinkedinSocialIcon,
  Mail,
} from "@/components/ui/Icons";
import { buildSafeTelHref } from "@/lib/footer/selectors";
import type { VerifiedContactDetails, VerifiedSocialLink } from "@/types/contact";
import type { FooterResumeActionData } from "@/types/footer";
import { cn } from "@/lib/utils";

export interface FooterContactLinksProps {
  contactDetails: VerifiedContactDetails;
  socials: readonly VerifiedSocialLink[];
  resumeAction: FooterResumeActionData;
  highlightResumeAction?: boolean;
  className?: string;
}

/**
 * Config-driven verified contact and CV actions for Global Footer (Phase 7.5 Sections 08–09).
 *
 * - Renders verified `mailto:`, email copy button, verified `tel:`, verified LinkedIn,
 *   and on-disk-verified CV download / Web Resume actions.
 * - Never renders broken links or invented placeholder contact details.
 */
export function FooterContactLinks({
  contactDetails,
  socials,
  resumeAction,
  highlightResumeAction = false,
  className,
}: FooterContactLinksProps) {
  const [copyStatus, setCopyStatus] = useState<string>("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(async (email: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        setCopiedEmail(true);
        setCopyStatus(`Copied ${email} to clipboard.`);
      } else {
        setCopyStatus("Clipboard unavailable — select and copy the email link directly.");
      }
    } catch {
      setCopyStatus("Clipboard unavailable — select and copy the email link directly.");
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
      setCopyStatus("");
    }, 3000);
  }, []);

  const telHref = buildSafeTelHref(contactDetails.phone);
  const linkedIn = socials.find((item) => item.id === "linkedin") ?? null;
  const hasDownloadPdf = Boolean(resumeAction.pdfHref && resumeAction.status !== "unavailable");

  const hasAnyItem =
    Boolean(contactDetails.email) ||
    Boolean(telHref) ||
    Boolean(linkedIn) ||
    hasDownloadPdf ||
    highlightResumeAction;

  if (!hasAnyItem) return null;

  return (
    <div data-footer-contact-links="" className={cn("gf-contact-links-wrap", className)}>
      <div className="gf-contact-pills">
        {contactDetails.email ? (
          <div className="gf-email-pair">
            <a
              href={`mailto:${contactDetails.email}`}
              className="gf-pill-action gf-pill-action--email"
            >
              <Mail
                className="h-4 w-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>{contactDetails.email}</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopyEmail(contactDetails.email as string)}
              aria-label={
                copiedEmail
                  ? "Copied email address to clipboard"
                  : `Copy email address ${contactDetails.email}`
              }
              className="gf-pill-icon-btn"
            >
              {copiedEmail ? (
                <Check
                  className="h-3.5 w-3.5 text-[#36B37E]"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              )}
              <span>{copiedEmail ? "Copied" : "Copy"}</span>
            </button>
          </div>
        ) : null}

        {telHref && contactDetails.phone ? (
          <a href={telHref} className="gf-pill-action">
            <span>{contactDetails.phone}</span>
          </a>
        ) : null}

        {linkedIn ? (
          <a
            href={linkedIn.href}
            target="_blank"
            rel="noopener noreferrer"
            className="gf-pill-action"
          >
            <LinkedinSocialIcon size={16} aria-hidden="true" />
            <span>LinkedIn</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </a>
        ) : null}

        {hasDownloadPdf && resumeAction.pdfHref ? (
          <a
            href={resumeAction.pdfHref}
            download={resumeAction.downloadFilename}
            className="gf-pill-action"
          >
            <Download
              className="h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>{resumeAction.status === "draft" ? "Download Draft CV" : "Download CV"}</span>
            {resumeAction.fileSizeLabel ? (
              <span className="gf-pill-meta" aria-hidden="true">
                PDF · {resumeAction.fileSizeLabel}
              </span>
            ) : null}
          </a>
        ) : null}

        {highlightResumeAction ? (
          <TransitionLink
            href={resumeAction.routeHref}
            prefetch={false}
            transitionTitle="Resume"
            className="gf-pill-action"
          >
            <span>View Resume</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </TransitionLink>
        ) : null}
      </div>

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {copyStatus}
      </span>
    </div>
  );
}
