"use client";

import { useRef } from "react";
import { aboutConfig } from "@/config/about";
import {
  getApprovedPortrait,
  getApprovedSignatureAsset,
  getPublicIdentityDetails,
  personalProfile,
} from "@/config/profile";
import { useAboutIntroAnimation } from "@/hooks/useAboutPortraitAnimation";
import { scrollChoreographyConfig } from "@/lib/motion/scroll-config";
import type {
  AboutActionConfig,
  IdentityDetailItem,
  PortraitAsset,
  SignatureAsset,
} from "@/types/profile";
import { cn } from "@/lib/utils";
import { AboutIntroduction } from "./AboutIntroduction";
import { AboutPortrait } from "./AboutPortrait";
import { PersonalIdentityDetails } from "./PersonalIdentityDetails";

export interface AboutPortraitSectionProps {
  sectionId?: string;
  introHeadingAs?: "h2" | "h4";
  eyebrow?: string | null;
  lead?: string;
  paragraphs?: readonly string[];
  portrait?: PortraitAsset | null;
  identityDetails?: readonly IdentityDetailItem[];
  signatureAsset?: SignatureAsset | null;
  signatureFallbackMode?: "wordmark" | "omit";
  wordmarkText?: string;
  actionOverride?: AboutActionConfig | null;
  /** Strictly dev-only flag to showcase the portrait asset specification frame in /design-system */
  showDevPortraitPlaceholder?: boolean;
  disableMotion?: boolean;
  disableParallax?: boolean;
  disableTransition?: boolean;
  playImmediately?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Asymmetrical Personal Introduction & Cinematic Portrait Composition (Prompt 21 Sections 18–35).
 *
 * - When an approved portrait exists (or dev placeholder is explicitly toggled inside /design-system):
 *   renders the 35% / 65% Dennis-inspired asymmetrical layout (left intro + details + signature + action,
 *   right large 4:5 cinematic portrait with reveal, overscan-safe parallax & subtle pointer depth).
 * - When no approved portrait exists on production `/about`:
 *   renders an honest, balanced 62% / 32% text-led editorial spread (left monumental introduction +
 *   wordmark + action; right verified identity details aligned beneath the Electric Blue globe badge).
 */
export function AboutPortraitSection({
  sectionId = "about-profile",
  introHeadingAs = "h2",
  eyebrow = aboutConfig.introduction.eyebrow,
  lead = aboutConfig.introduction.lead,
  paragraphs = aboutConfig.introduction.paragraphs,
  portrait = getApprovedPortrait(personalProfile),
  identityDetails = getPublicIdentityDetails(personalProfile),
  signatureAsset = getApprovedSignatureAsset(personalProfile),
  signatureFallbackMode = personalProfile.signature.fallbackMode,
  wordmarkText = personalProfile.signature.wordmarkText,
  actionOverride,
  showDevPortraitPlaceholder = false,
  disableMotion = false,
  disableParallax = false,
  disableTransition = false,
  playImmediately = false,
  replayKey = 0,
  className,
}: AboutPortraitSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const eyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const leadRef = useRef<HTMLHeadingElement | null>(null);
  const paragraphsContainerRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const actionRef = useRef<HTMLDivElement | null>(null);

  const hasApprovedPortrait = Boolean(portrait && portrait.approvedForPublication && portrait.src);
  const showPortraitColumn = hasApprovedPortrait || showDevPortraitPlaceholder;

  useAboutIntroAnimation({
    sectionRef,
    leadRef,
    eyebrowRef,
    paragraphsContainerRef,
    detailsRef,
    actionRef,
    disabled: disableMotion,
    playImmediately,
    replayKey,
  });

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      data-about-portrait-section=""
      data-about-layout={showPortraitColumn ? "portrait-split" : "text-led"}
      aria-label="Personal introduction and profile"
      className={cn("about-profile-section", className)}
    >
      <div className="about-container">
        <div
          className="about-profile-grid"
          data-has-portrait={showPortraitColumn ? "true" : "false"}
          data-sticky-portrait={
            scrollChoreographyConfig.enabled &&
            scrollChoreographyConfig.stickySectionsEnabled &&
            !disableMotion
              ? "true"
              : "false"
          }
        >
          <AboutIntroduction
            eyebrowRef={eyebrowRef}
            leadRef={leadRef}
            paragraphsContainerRef={paragraphsContainerRef}
            detailsRef={showPortraitColumn ? detailsRef : undefined}
            actionRef={actionRef}
            headingAs={introHeadingAs}
            eyebrow={eyebrow}
            lead={lead}
            paragraphs={paragraphs}
            inlineIdentityDetails={showPortraitColumn ? identityDetails : undefined}
            signatureAsset={signatureAsset}
            signatureFallbackMode={signatureFallbackMode}
            wordmarkText={wordmarkText}
            actionOverride={actionOverride}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
            playSignatureImmediately={playImmediately}
            replayKey={replayKey}
          />

          {showPortraitColumn ? (
            <AboutPortrait
              portrait={portrait}
              showDevPlaceholder={showDevPortraitPlaceholder}
              disableMotion={disableMotion}
              disableParallax={disableParallax}
              revealTrigger={playImmediately ? "immediate" : "scroll"}
              replayKey={replayKey}
            />
          ) : (
            <PersonalIdentityDetails detailsRef={detailsRef} items={identityDetails} />
          )}
        </div>
      </div>
    </section>
  );
}
