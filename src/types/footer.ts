import type { AvailabilityStatus } from "@/components/ui/StatusIndicator";
import type { VerifiedContactDetails, VerifiedSocialLink } from "./contact";

/**
 * Route-aware Global Footer variants (Phase 7.5 Section 17).
 *
 * - `"home-full"`: Full signature cinematic contact CTA on `/`
 * - `"work-cta"`: Project-focused cinematic contact CTA on `/work`
 * - `"case-study-compact"`: Slim compact footer preserving Next Project as primary CTA on `/work/[slug]`
 * - `"about-compact"`: Seamless dark continuation below `AboutConclusion` with direct Resume & CV access
 * - `"services-compact"`: Seamless dark continuation below `ServicesContactTransition`
 * - `"skills-compact"`: Seamless dark continuation below `SkillsConclusion`
 * - `"experience-compact"`: Compact professional footer below `ExperienceConclusion` with Resume access
 * - `"resume-compact"`: Compact professional footer below `ResumeRecruiterCta` (hidden in `@media print`)
 * - `"contact-compact"`: Compact essential footer on `/contact` (never repeats contact CTA under the form)
 */
export type FooterVariantId =
  | "home-full"
  | "work-cta"
  | "case-study-compact"
  | "about-compact"
  | "services-compact"
  | "skills-compact"
  | "experience-compact"
  | "resume-compact"
  | "contact-compact";

export type FooterLayoutMode = "cinematic" | "compact";

export interface FooterCtaSpec {
  readonly eyebrow: string;
  readonly headlineLines: readonly [string, string];
  readonly supportingText?: string;
  readonly buttonLabel: string;
  readonly buttonHref: string;
  readonly buttonTransitionTitle: string;
  readonly showPortrait: boolean;
}

export interface FooterInlinePrompt {
  readonly label: string;
  readonly actionLabel: string;
  readonly href: string;
  readonly transitionTitle: string;
}

export interface FooterVariantConfig {
  readonly id: FooterVariantId;
  readonly mode: FooterLayoutMode;
  /** Render curved top transition from preceding light `#FFFFFF` section into dark `#1C1D20` footer. */
  readonly showTopCurve: boolean;
  readonly cta: FooterCtaSpec | null;
  readonly inlinePrompt: FooterInlinePrompt | null;
  readonly highlightResumeAction: boolean;
  readonly showWordmark: boolean;
  readonly showAvailability: boolean;
  readonly showBackToTop: boolean;
  /** Hide navigation link matching current page or show full set cleanly. */
  readonly omitContactNavLink?: boolean;
}

export interface FooterPortraitData {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly blurDataURL?: string;
  readonly isDemo: boolean;
}

export interface FooterResumeActionData {
  readonly routeHref: "/resume";
  readonly pdfHref: string | null;
  readonly downloadFilename: string;
  readonly status: "draft" | "approved" | "unavailable";
  readonly fileSizeLabel: string | null;
}

export interface FooterNavLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly transitionTitle: string;
}

export interface GlobalFooterData {
  readonly ownerName: string;
  readonly primaryRole: string;
  readonly locationDisplay: string | null;
  readonly timeZone: string;
  readonly availabilityStatus: AvailabilityStatus;
  readonly availabilityLabel: string | null;
  readonly portrait: FooterPortraitData | null;
  readonly contactDetails: VerifiedContactDetails;
  readonly socials: readonly VerifiedSocialLink[];
  readonly resumeAction: FooterResumeActionData;
  readonly navigationLinks: readonly FooterNavLink[];
  readonly copyrightYear: number;
  readonly creditText: string;
  readonly wordmarkText: string;
}
