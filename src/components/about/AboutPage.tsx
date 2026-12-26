import { aboutConfig } from "@/config/about";
import {
  getApprovedPortrait,
  getApprovedSignatureAsset,
  getPublicIdentityDetails,
  personalProfile,
} from "@/config/profile";
import type {
  AboutActionConfig,
  IdentityDetailItem,
  PortraitAsset,
  SignatureAsset,
} from "@/types/profile";
import { cn } from "@/lib/utils";
import { AboutHero } from "./AboutHero";
import { AboutPageCoordinator } from "./AboutPageCoordinator";
import { AboutPortraitSection } from "./AboutPortraitSection";
import { AboutSectionTransition } from "./AboutSectionTransition";
import type { AboutPageChapter } from "@/types/personal";

export interface AboutPageProps {
  /** Override headline/eyebrow/profile fields inside dev playground specimens */
  headline?: string;
  eyebrow?: string | null;
  headingAs?: "h1" | "h3";
  introEyebrow?: string | null;
  introLead?: string;
  introParagraphs?: readonly string[];
  portrait?: PortraitAsset | null;
  identityDetails?: readonly IdentityDetailItem[];
  signatureAsset?: SignatureAsset | null;
  signatureFallbackMode?: "wordmark" | "omit";
  actionOverride?: AboutActionConfig | null;
  showGlobe?: boolean;
  afterProfile?: React.ReactNode;
  /** Rendered sections chapter registry for AboutPageCoordinator (Prompt 25 Sections 63–65) */
  chapters?: readonly AboutPageChapter[];
  showClosingTransition?: boolean;
  /** Strictly dev-only flag for /design-system specimens */
  showDevPortraitPlaceholder?: boolean;
  disableMotion?: boolean;
  disableParallax?: boolean;
  disableTransition?: boolean;
  playImmediately?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Server-compatible About Page composition (Prompt 21 Sections 01–06).
 *
 * Pure White `#FFFFFF` canvas (`data-surface="light"`) pairing Charcoal `#1C1D20`
 * typography with selective Electric Blue `#455CE9` accents. Leaves clean extension
 * slots beneath `AboutPortraitSection` for upcoming Prompts 22–25 without rendering
 * empty public sections or unfinished placeholder blocks.
 */
export function AboutPage({
  headline = aboutConfig.headline.text,
  eyebrow = aboutConfig.headline.eyebrow,
  headingAs = "h1",
  introEyebrow = aboutConfig.introduction.eyebrow,
  introLead = aboutConfig.introduction.lead,
  introParagraphs = aboutConfig.introduction.paragraphs,
  portrait = getApprovedPortrait(personalProfile),
  identityDetails = getPublicIdentityDetails(personalProfile),
  signatureAsset = getApprovedSignatureAsset(personalProfile),
  signatureFallbackMode = personalProfile.signature.fallbackMode,
  actionOverride,
  showGlobe = aboutConfig.globe.enabled,
  afterProfile,
  chapters,
  showClosingTransition = true,
  showDevPortraitPlaceholder = false,
  disableMotion = false,
  disableParallax = false,
  disableTransition = false,
  playImmediately = false,
  replayKey = 0,
  className,
}: AboutPageProps) {
  const heroAndProfile = (
    <div data-about-surface-band="light">
      {/* Sections 02–03: Oversized Editorial Hero, Hairline Divider & Electric Blue Globe Badge */}
      <AboutHero
        headingId={headingAs === "h1" ? "about-hero-heading" : undefined}
        headingAs={headingAs}
        headline={headline}
        eyebrow={eyebrow}
        showGlobe={showGlobe}
        disableMotion={disableMotion}
        disableScrollParallax={disableParallax}
        replayKey={replayKey}
      />

      {/* Sections 04–06: Personal Introduction, Verified Identity Details, Signature & Portrait */}
      <AboutPortraitSection
        sectionId={headingAs === "h1" ? "about-profile" : undefined}
        introHeadingAs={headingAs === "h1" ? "h2" : "h4"}
        eyebrow={introEyebrow}
        lead={introLead}
        paragraphs={introParagraphs}
        portrait={portrait}
        identityDetails={identityDetails}
        signatureAsset={signatureAsset}
        signatureFallbackMode={signatureFallbackMode}
        actionOverride={actionOverride}
        showDevPortraitPlaceholder={showDevPortraitPlaceholder}
        disableMotion={disableMotion}
        disableParallax={disableParallax}
        disableTransition={disableTransition}
        playImmediately={playImmediately}
        replayKey={replayKey}
      />
    </div>
  );

  const lowerContent = (
    <>
      {afterProfile}
      {showClosingTransition ? (
        <AboutSectionTransition disableTransition={disableTransition} />
      ) : null}
    </>
  );

  return (
    <article data-surface="light" data-about-page="" className={cn("about-page", className)}>
      {chapters ? (
        <AboutPageCoordinator
          chapters={chapters}
          hero={heroAndProfile}
          disableMotion={disableMotion}
        >
          {lowerContent}
        </AboutPageCoordinator>
      ) : (
        <>
          {heroAndProfile}
          {lowerContent}
        </>
      )}
    </article>
  );
}
