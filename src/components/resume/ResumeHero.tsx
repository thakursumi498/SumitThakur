"use client";

import Image from "next/image";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { StatusIndicator } from "@/components/shared/StatusIndicator";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, Download, FileText, ICON_STROKE_WIDTH, MapPin } from "@/components/ui/Icons";
import { resumeConfig } from "@/config/resume";
import type { ProfessionalProfile, ResolvedResumeDocument, ResumeViewMode } from "@/types/resume";

export interface ResumeHeroProps {
  profile: ProfessionalProfile;
  document: ResolvedResumeDocument;
  mode: ResumeViewMode;
  directEmail: string | null;
}

/**
 * Editorial Resume Hero section (Phase 7.4 Section 04).
 *
 * - Oversized responsive DM Sans display hierarchy (`Sumit Thakur` + verified role + concise summary).
 * - Primary actions: Download CV (only when PDF verified on disk), View work, Get in touch (`/contact?type=job`).
 * - Optional editorial portrait rendered ONLY in Portfolio Mode and explicitly captioned when using
 *   a temporary demo asset; omitted cleanly in Recruiter Mode and print.
 * - Centralized availability badge rendered strictly when owner-configured (hidden when unconfigured).
 */
export function ResumeHero({ profile, document: resumeDoc, mode, directEmail }: ResumeHeroProps) {
  const { isReducedMotion } = useAnimationContext();
  const isRecruiter = mode === "recruiter";
  const disableMotion = isRecruiter || isReducedMotion;
  const showAvailability =
    profile.availabilityStatus !== "hidden" && profile.availabilityStatus !== "unconfigured";

  return (
    <header data-resume-hero="" className="res-hero">
      <div className="res-container">
        <div className="res-hero-top">
          <div className="res-hero-main">
            <div className="res-hero-meta-row" data-resume-reveal="">
              <span className="res-eyebrow">{resumeConfig.hero.eyebrow}</span>
              {profile.locationDisplay ? (
                <span className="res-meta-chip">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>{profile.locationDisplay}</span>
                </span>
              ) : null}
              {resumeDoc.available && resumeDoc.status === "draft" ? (
                <span className="res-draft-badge" data-resume-draft-badge="">
                  Draft ATS CV — Verified Facts Only
                </span>
              ) : null}
            </div>

            <h1 className="res-hero-name" data-resume-reveal="">
              {profile.fullName}
            </h1>

            <p className="res-hero-role" data-resume-reveal="">
              {profile.professionalTitle}
            </p>

            <p className="res-hero-summary" data-resume-reveal="">
              {profile.summary}
            </p>

            {showAvailability ? (
              <div className="mt-5" data-resume-reveal="">
                <StatusIndicator
                  status={profile.availabilityStatus}
                  label={profile.availabilityLabel ?? undefined}
                  pulse={!disableMotion}
                  paused={disableMotion}
                  tone="default"
                />
              </div>
            ) : null}

            {/* Print-only header contact line (visible strictly in @media print) */}
            <p className="res-print-contact-line">
              {[
                profile.locationDisplay,
                directEmail,
                "Portfolio: /work",
                "Hiring inquiries: /contact?type=job",
              ]
                .filter(Boolean)
                .join("  ·  ")}
            </p>
          </div>

          {!isRecruiter && profile.portrait ? (
            <figure
              className="res-hero-portrait-figure"
              data-resume-no-print=""
              data-resume-reveal=""
              data-demo-asset={profile.portrait.isDemo ? "true" : "false"}
            >
              <div className="res-hero-portrait-frame">
                <Image
                  src={profile.portrait.src}
                  alt={profile.portrait.alt}
                  width={profile.portrait.width}
                  height={profile.portrait.height}
                  sizes="(max-width: 767px) 84px, 124px"
                  placeholder={profile.portrait.blurDataURL ? "blur" : undefined}
                  blurDataURL={profile.portrait.blurDataURL}
                  priority
                  className="h-full w-full object-cover object-top"
                />
              </div>
              {profile.portrait.isDemo ? (
                <figcaption className="res-hero-portrait-caption">
                  Illustrative studio placeholder
                </figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>

        {/* Primary Action Strip (hidden in @media print) */}
        <div className="res-hero-actions" data-resume-no-print="" data-resume-reveal="">
          {resumeDoc.available ? (
            <Magnetic preset="subtle" maxOffsetPx={12} disabled={disableMotion}>
              <CursorTarget mode="link" as="span" disabled={disableMotion} className="inline-flex">
                <a
                  href={resumeDoc.filePath}
                  download={resumeDoc.downloadFilename}
                  data-resume-download-primary=""
                  className="res-btn res-btn--primary"
                >
                  <Download
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>
                    {resumeDoc.status === "draft"
                      ? resumeConfig.hero.primaryActions.downloadDraftLabel
                      : resumeConfig.hero.primaryActions.downloadLabel}
                  </span>
                  {resumeDoc.fileSizeLabel ? (
                    <span className="res-btn-meta">PDF · {resumeDoc.fileSizeLabel}</span>
                  ) : null}
                </a>
              </CursorTarget>
            </Magnetic>
          ) : null}

          <Magnetic preset="subtle" maxOffsetPx={10} disabled={disableMotion}>
            <CursorTarget mode="link" as="span" disabled={disableMotion} className="inline-flex">
              <TransitionLink
                href="/work"
                transitionTitle="Work"
                className="res-btn res-btn--secondary"
              >
                <span>{resumeConfig.hero.primaryActions.viewWorkLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </CursorTarget>
          </Magnetic>

          <Magnetic preset="subtle" maxOffsetPx={10} disabled={disableMotion}>
            <CursorTarget mode="link" as="span" disabled={disableMotion} className="inline-flex">
              <TransitionLink
                href={resumeConfig.recruiterCta.primaryHref}
                transitionTitle="Contact"
                className="res-btn res-btn--secondary"
              >
                <span>{resumeConfig.hero.primaryActions.contactLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </CursorTarget>
          </Magnetic>
        </div>

        {resumeDoc.available && resumeDoc.draftNotice ? (
          <p className="res-draft-note" data-resume-draft-note="">
            <FileText
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>{resumeDoc.draftNotice}</span>
          </p>
        ) : null}

        <div className="res-hero-rule" aria-hidden="true" />
      </div>
    </header>
  );
}
