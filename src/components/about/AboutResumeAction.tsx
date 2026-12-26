"use client";

import type { RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { aboutConfig } from "@/config/about";
import { getVerifiedResumeDestination, personalProfile } from "@/config/profile";
import type { AboutActionConfig, PersonalProfile } from "@/types/profile";
import { cn } from "@/lib/utils";

export interface AboutResumeActionProps {
  actionRef?: RefObject<HTMLDivElement | null>;
  profile?: PersonalProfile;
  /** Optional explicit override (e.g. dev playground testing View/Download/Work states) */
  actionOverride?: AboutActionConfig | null;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Secondary magnetic outlined pill action beneath the personal introduction
 * (Prompt 21 Sections 37–38).
 *
 * - Renders `"Download resume"` ONLY when an approved local PDF actually exists.
 * - Renders `"View resume"` when an approved resume page or external URL is verified.
 * - Otherwise cleanly renders the single verified secondary action (`"Explore my work"` -> `/work`).
 */
export function AboutResumeAction({
  actionRef,
  profile = personalProfile,
  actionOverride,
  disableMotion = false,
  disableTransition = false,
  className,
}: AboutResumeActionProps) {
  const { isReducedMotion } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion;

  let resolved: AboutActionConfig | null = actionOverride ?? null;

  if (actionOverride === undefined) {
    const verifiedResume = getVerifiedResumeDestination(profile);
    if (verifiedResume) {
      resolved = {
        label: verifiedResume.isDownload
          ? aboutConfig.actions.resumeLabelDownload
          : aboutConfig.actions.resumeLabelView,
        href: verifiedResume.href,
        download: verifiedResume.isDownload,
        external: verifiedResume.isExternal,
        transitionTitle:
          verifiedResume.isDownload || verifiedResume.isExternal ? undefined : "Resume",
      };
    } else {
      resolved = aboutConfig.actions.fallbackAction;
    }
  }

  if (!resolved) {
    return null;
  }

  const innerContent = (
    <>
      <span aria-hidden="true" className="about-action-pill-fill" />
      <span data-magnetic-inner="" className="about-action-pill-label">
        <span>{resolved.label}</span>
        <ArrowUpRight
          className="h-4 w-4 shrink-0"
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      </span>
    </>
  );

  const actionNode =
    resolved.download || resolved.external ? (
      <a
        href={resolved.href}
        download={resolved.download ? true : undefined}
        target={resolved.external ? "_blank" : undefined}
        rel={resolved.external ? "noopener noreferrer" : undefined}
        aria-label={resolved.ariaLabel}
        data-magnetic-target=""
        data-reduced={effectiveReduced ? "true" : "false"}
        data-about-action={resolved.download ? "resume-download" : "resume-external"}
        className="about-action-pill"
      >
        {innerContent}
      </a>
    ) : (
      <TransitionLink
        href={resolved.href}
        aria-label={resolved.ariaLabel}
        transitionTitle={resolved.transitionTitle}
        disableTransition={disableTransition}
        data-magnetic-target=""
        data-reduced={effectiveReduced ? "true" : "false"}
        data-about-action="internal"
        className="about-action-pill"
      >
        {innerContent}
      </TransitionLink>
    );

  const showSecondaryWebResume =
    actionOverride === undefined && resolved.href !== profile.resume.routeHref;

  return (
    <div
      ref={actionRef}
      className={cn("about-action-wrap flex flex-wrap items-center gap-x-6 gap-y-4", className)}
    >
      <Magnetic preset="standard" maxOffsetPx={16} disabled={effectiveReduced}>
        <CursorTarget mode="link" as="span" disabled={effectiveReduced} className="inline-flex">
          {actionNode}
        </CursorTarget>
      </Magnetic>

      {showSecondaryWebResume ? (
        <TransitionLink
          href={profile.resume.routeHref}
          transitionTitle="Resume"
          disableTransition={disableTransition}
          className="type-body-sm ds-link-underline inline-flex items-center gap-1.5 font-medium text-[var(--color-charcoal)]/80 transition-colors hover:text-[var(--color-charcoal)]"
        >
          <span>View web resume</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 shrink-0"
            strokeWidth={ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </TransitionLink>
      ) : null}
    </div>
  );
}
