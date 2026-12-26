"use client";

import { useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { StatusIndicator } from "@/components/shared/StatusIndicator";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ICON_STROKE_WIDTH,
  LinkedinSocialIcon,
} from "@/components/ui/Icons";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import type { ProfessionalProfile, ResolvedResumeDocument, ResumeViewMode } from "@/types/resume";

export interface ResumeRecruiterCtaProps {
  profile: ProfessionalProfile;
  document: ResolvedResumeDocument;
  directEmail: string | null;
  linkedInUrl: string | null;
  mode: ResumeViewMode;
}

/**
 * Editorial hiring CTA section (`#hiring-cta`, Section 19).
 *
 * - Dark Charcoal `#1C1D20` band matching the portfolio's signature closing cadence.
 * - Primary CTA: `"Contact me"` linking directly to `/contact?type=job` (validated in Phase 7.2).
 * - Displays only verified secondary actions (Download CV, Copy professional email, LinkedIn).
 * - Cleanly hidden in `@media print` so printed A4 resumes stay purely document-oriented.
 */
export function ResumeRecruiterCta({
  profile,
  document: resumeDoc,
  directEmail,
  linkedInUrl,
  mode,
}: ResumeRecruiterCtaProps) {
  const { isReducedMotion } = useAnimationContext();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const disableMotion = mode === "recruiter" || isReducedMotion;
  const showAvailability =
    profile.availabilityStatus !== "hidden" && profile.availabilityStatus !== "unconfigured";

  const handleCopyEmail = async () => {
    if (!directEmail) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(directEmail);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2600);
      }
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section
      aria-labelledby="resume-recruiter-cta-heading"
      data-surface="dark"
      data-resume-cta=""
      data-resume-no-print=""
      className="res-cta-section"
    >
      <div className="res-container">
        <div className="res-cta-top">
          <div className="res-cta-copy">
            <p className="res-eyebrow res-eyebrow--dark">{resumeConfig.recruiterCta.eyebrow}</p>
            <h2 id="resume-recruiter-cta-heading" className="res-cta-headline">
              {resumeConfig.recruiterCta.headline}
            </h2>
            <p className="res-cta-supporting">{resumeConfig.recruiterCta.supportingText}</p>

            {showAvailability ? (
              <div className="mt-6">
                <StatusIndicator
                  status={profile.availabilityStatus}
                  label={profile.availabilityLabel ?? undefined}
                  pulse={!disableMotion}
                  paused={disableMotion}
                  tone="hero"
                />
              </div>
            ) : null}
          </div>

          <span className="res-cta-arrow" aria-hidden="true">
            <ArrowDownLeft className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
          </span>
        </div>

        <div className="res-cta-rule-row">
          <div className="res-cta-rule" aria-hidden="true" />
          <div className="res-cta-btn-slot">
            <CircularMagneticButton
              href={resumeConfig.recruiterCta.primaryHref}
              variant="blue"
              size="lg"
              transitionTitle="Contact"
              disableMotion={disableMotion}
            >
              {resumeConfig.recruiterCta.primaryLabel}
            </CircularMagneticButton>
          </div>
        </div>

        <div className="res-cta-secondary-row">
          {resumeDoc.available ? (
            <a
              href={resumeDoc.filePath}
              download={resumeDoc.downloadFilename}
              aria-label={
                resumeDoc.status === "draft"
                  ? `${resumeConfig.hero.primaryActions.downloadDraftLabel} — ${siteConfig.name} resume PDF`
                  : `Download resume — ${siteConfig.name} resume PDF`
              }
              className="res-cta-pill"
            >
              <Download
                className="h-4 w-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>
                {resumeDoc.status === "draft"
                  ? resumeConfig.hero.primaryActions.downloadDraftLabel
                  : "Download resume"}
              </span>
            </a>
          ) : null}

          {directEmail ? (
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy professional email ${directEmail}`}
              className="res-cta-pill"
            >
              {copiedEmail ? (
                <Check
                  className="h-4 w-4 shrink-0 text-[#36B37E]"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              ) : (
                <Copy
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              )}
              <span>{copiedEmail ? "Email copied" : directEmail}</span>
            </button>
          ) : null}

          {linkedInUrl ? (
            <a
              href={linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View Sumit Thakur LinkedIn profile"
              className="res-cta-pill"
            >
              <LinkedinSocialIcon size={16} aria-hidden="true" />
              <span>View LinkedIn</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
