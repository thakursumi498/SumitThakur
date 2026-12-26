"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { resumeConfig } from "@/config/resume";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";
import { buildResumeModeHref, parseResumeViewMode } from "@/lib/resume/selectors";
import type { ResumePageData, ResumeViewMode } from "@/types/resume";
import { ResumeCertificationsSection } from "./ResumeCertificationsSection";
import { ResumeControlsBar } from "./ResumeControlsBar";
import { ResumeEducationSection } from "./ResumeEducationSection";
import { ResumeExperienceSection } from "./ResumeExperienceSection";
import { ResumeHero } from "./ResumeHero";
import { ResumeProfessionalLinksSection } from "./ResumeProfessionalLinksSection";
import { ResumeProjectsSection } from "./ResumeProjectsSection";
import { ResumeQuickSummary } from "./ResumeQuickSummary";
import { ResumeRecruiterCta } from "./ResumeRecruiterCta";
import { ResumeSectionNav } from "./ResumeSectionNav";
import { ResumeSkillsSection } from "./ResumeSkillsSection";

export interface ResumePageClientProps {
  data: ResumePageData;
}

/**
 * Interactive coordinator for `/resume` (Phase 7.4).
 *
 * - Shares ONE verified `ResumePageData` payload between Portfolio Mode and Recruiter Mode.
 * - Synchronizes `?view=recruiter` cleanly on mount, user toggle, and browser history `popstate`
 *   while allowing `/resume` to remain statically rendered for fast production delivery.
 * - Runs restrained GSAP ScrollTrigger reveals ONLY in Portfolio Mode with motion enabled;
 *   never hides content when JavaScript is unavailable, under reduced motion, or in Recruiter Mode.
 */
export function ResumePageClient({ data }: ResumePageClientProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const [mode, setMode] = useState<ResumeViewMode>(data.initialViewMode);

  // Sync direct `?view=recruiter` URL visits and browser Back/Forward transitions
  useEffect(() => {
    if (!data.visibility.enableRecruiterMode) return;

    const syncFromLocation = () => {
      const params = new URLSearchParams(window.location.search);
      const rawView = params.get("view") ?? params.get("mode");
      const parsed = parseResumeViewMode(rawView, data.visibility.enableRecruiterMode);
      setMode(parsed);
    };

    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [data.visibility.enableRecruiterMode]);

  const handleModeChange = useCallback(
    (nextMode: ResumeViewMode) => {
      if (!data.visibility.enableRecruiterMode) return;
      setMode(nextMode);
      if (typeof window !== "undefined") {
        const hash = window.location.hash || "";
        const nextUrl = `${buildResumeModeHref(nextMode)}${hash}`;
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    },
    [data.visibility.enableRecruiterMode]
  );

  const allowEditorialMotion =
    mode === "portfolio" && !isReducedMotion && motionProfile !== "reduced";

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || !allowEditorialMotion) return;

      // Skip editorial entrance animations immediately when arriving directly on ?view=recruiter
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const directUrlMode = parseResumeViewMode(
          params.get("view") ?? params.get("mode"),
          data.visibility.enableRecruiterMode
        );
        if (directUrlMode === "recruiter") return;
      }

      ensureGsapRegistered();

      const heroItems = gsap.utils.toArray<HTMLElement>("[data-resume-hero] [data-resume-reveal]");
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 22,
          opacity: 0,
          duration: resumeConfig.motion.heroDuration,
          stagger: resumeConfig.motion.heroStagger,
          ease: MOTION_TOKENS.easings.entrance,
          clearProps: "transform,opacity",
        });
      }

      const sectionItems = gsap.utils.toArray<HTMLElement>(
        "[data-resume-section] [data-resume-reveal]"
      );
      for (const item of sectionItems) {
        gsap.from(item, {
          y: 18,
          opacity: 0,
          duration: resumeConfig.motion.sectionDuration,
          ease: MOTION_TOKENS.easings.entrance,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: item,
            start: resumeConfig.motion.revealStart,
            once: true,
          },
        });
      }
    },
    { scope: rootRef, dependencies: [allowEditorialMotion], revertOnUpdate: true }
  );

  return (
    <div
      ref={rootRef}
      data-surface="light"
      data-resume-page=""
      data-resume-mode={mode}
      className="res-page"
    >
      <ResumeHero
        profile={data.profile}
        document={data.document}
        mode={mode}
        directEmail={data.directEmail}
      />

      <ResumeControlsBar
        mode={mode}
        enableRecruiterMode={data.visibility.enableRecruiterMode}
        document={data.document}
        onModeChange={handleModeChange}
      />

      <div className="res-document-shell">
        <ResumeSectionNav sections={data.sections} />

        <div className="res-document-body">
          <ResumeQuickSummary items={data.quickSummary} />

          <ResumeExperienceSection
            experiences={data.experiences}
            totalExperienceLabel={data.totalExperienceLabel}
            mode={mode}
          />

          <ResumeSkillsSection skills={data.skills} mode={mode} />

          <ResumeProjectsSection projects={data.projects} mode={mode} />

          <ResumeEducationSection education={data.education} />

          <ResumeCertificationsSection certifications={data.certifications} />

          <ResumeProfessionalLinksSection links={data.links} />
        </div>
      </div>

      <ResumeRecruiterCta
        profile={data.profile}
        document={data.document}
        directEmail={data.directEmail}
        linkedInUrl={data.linkedInUrl}
        mode={mode}
      />
    </div>
  );
}
