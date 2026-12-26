import type { RefObject } from "react";
import { ArrowDownRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { AboutActionConfig, IdentityDetailItem, SignatureAsset } from "@/types/profile";
import { cn } from "@/lib/utils";
import { AboutResumeAction } from "./AboutResumeAction";
import { PersonalIdentityDetails } from "./PersonalIdentityDetails";
import { PersonalSignature } from "./PersonalSignature";

export interface AboutIntroductionProps {
  eyebrowRef?: RefObject<HTMLParagraphElement | null>;
  leadRef?: RefObject<HTMLHeadingElement | null>;
  paragraphsContainerRef?: RefObject<HTMLDivElement | null>;
  detailsRef?: RefObject<HTMLDivElement | null>;
  actionRef?: RefObject<HTMLDivElement | null>;
  headingAs?: "h2" | "h4";
  eyebrow?: string | null;
  lead: string;
  paragraphs: readonly string[];
  /** Inline verified details inside the introduction column when paired with a right-hand portrait */
  inlineIdentityDetails?: readonly IdentityDetailItem[];
  signatureAsset?: SignatureAsset | null;
  signatureFallbackMode?: "wordmark" | "omit";
  wordmarkText?: string;
  actionOverride?: AboutActionConfig | null;
  disableMotion?: boolean;
  disableTransition?: boolean;
  playSignatureImmediately?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Editorial personal introduction column (Prompt 21 Sections 27–38).
 * Communicates verified positioning, human craft, personal wordmark/signature,
 * and a single restrained secondary magnetic action.
 */
export function AboutIntroduction({
  eyebrowRef,
  leadRef,
  paragraphsContainerRef,
  detailsRef,
  actionRef,
  headingAs = "h2",
  eyebrow,
  lead,
  paragraphs,
  inlineIdentityDetails,
  signatureAsset,
  signatureFallbackMode = "wordmark",
  wordmarkText,
  actionOverride,
  disableMotion = false,
  disableTransition = false,
  playSignatureImmediately = false,
  replayKey = 0,
  className,
}: AboutIntroductionProps) {
  const LeadTag = headingAs;

  return (
    <div data-about-introduction="" className={cn("about-intro-col", className)}>
      <span aria-hidden="true" className="about-intro-arrow">
        <ArrowDownRight className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} />
      </span>

      {eyebrow ? (
        <p ref={eyebrowRef} data-about-intro-eyebrow="" className="about-intro-eyebrow">
          {eyebrow}
        </p>
      ) : null}

      <LeadTag ref={leadRef} data-about-intro-lead="" className="about-intro-lead">
        {lead}
      </LeadTag>

      {paragraphs.length > 0 ? (
        <div ref={paragraphsContainerRef} className="about-intro-paragraphs">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="about-intro-paragraph">
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}

      {inlineIdentityDetails && inlineIdentityDetails.length > 0 ? (
        <PersonalIdentityDetails
          detailsRef={detailsRef}
          items={inlineIdentityDetails}
          className="mt-8"
        />
      ) : null}

      <PersonalSignature
        asset={signatureAsset}
        fallbackMode={signatureFallbackMode}
        wordmarkText={wordmarkText}
        decorative
        disableMotion={disableMotion}
        playImmediately={playSignatureImmediately}
        replayKey={replayKey}
      />

      <AboutResumeAction
        actionRef={actionRef}
        actionOverride={actionOverride}
        disableMotion={disableMotion}
        disableTransition={disableTransition}
      />
    </div>
  );
}
