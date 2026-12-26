import { siteConfig } from "@/config/site";
import type { FooterVariantConfig, FooterVariantId } from "@/types/footer";

/**
 * Centralized route-aware Global Footer configuration (Phase 7.5 Sections 04, 05, 14–18).
 *
 * Every variant consumes the exact same verified `GlobalFooterData` from `siteConfig`,
 * `personalProfile`, `resumeConfig`, and `PORTFOLIO_ASSETS`, while tailoring visual weight
 * so pages with their own dedicated closing CTA (`/about`, `/services`, `/skills`,
 * `/resume`, `/work/[slug]`, `/contact`) never display redundant stacked full-screen CTAs.
 */
export const FOOTER_VARIANTS: Readonly<Record<FooterVariantId, FooterVariantConfig>> = {
  "home-full": {
    id: "home-full",
    mode: "cinematic",
    showTopCurve: true,
    cta: {
      eyebrow: "Let's Collaborate",
      headlineLines: ["Let's make", "something happen."],
      supportingText:
        "Available for ambitious software engineering, full-stack products, and AI automation conversations.",
      buttonLabel: "Get in touch",
      buttonHref: "/contact",
      buttonTransitionTitle: "Contact",
      showPortrait: true,
    },
    inlinePrompt: null,
    highlightResumeAction: true,
    showWordmark: true,
    showAvailability: true,
    showBackToTop: true,
  },
  "work-cta": {
    id: "work-cta",
    mode: "cinematic",
    showTopCurve: true,
    cta: {
      eyebrow: "Start a Project",
      headlineLines: ["Have a project", "in mind?"],
      supportingText:
        "Looking to design and build a full-stack web application, SaaS platform, or AI workflow? Let's talk.",
      buttonLabel: "Start a project",
      buttonHref: "/contact?type=project",
      buttonTransitionTitle: "Contact",
      showPortrait: true,
    },
    inlinePrompt: null,
    highlightResumeAction: false,
    showWordmark: true,
    showAvailability: true,
    showBackToTop: true,
  },
  "case-study-compact": {
    id: "case-study-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: {
      label: "Interested in a similar product or architecture?",
      actionLabel: "Start a project inquiry",
      href: "/contact?type=project",
      transitionTitle: "Contact",
    },
    highlightResumeAction: false,
    showWordmark: false,
    showAvailability: false,
    showBackToTop: true,
  },
  "about-compact": {
    id: "about-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: {
      label: "Review verified qualifications and ATS-oriented CV",
      actionLabel: "Open web resume",
      href: "/resume",
      transitionTitle: "Resume",
    },
    highlightResumeAction: true,
    showWordmark: true,
    showAvailability: false,
    showBackToTop: true,
  },
  "services-compact": {
    id: "services-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: {
      label: "Ready to scope a technical build or automation workflow?",
      actionLabel: "Start a project inquiry",
      href: "/contact?type=project",
      transitionTitle: "Contact",
    },
    highlightResumeAction: false,
    showWordmark: true,
    showAvailability: false,
    showBackToTop: true,
  },
  "skills-compact": {
    id: "skills-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: {
      label: "Hiring an engineer or scoping a full-stack build?",
      actionLabel: "Discuss an opportunity",
      href: "/contact?type=job",
      transitionTitle: "Contact",
    },
    highlightResumeAction: true,
    showWordmark: true,
    showAvailability: false,
    showBackToTop: true,
  },
  "experience-compact": {
    id: "experience-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: {
      label: "Looking for a structured recruiter view or downloadable CV?",
      actionLabel: "View web resume",
      href: "/resume",
      transitionTitle: "Resume",
    },
    highlightResumeAction: true,
    showWordmark: false,
    showAvailability: false,
    showBackToTop: true,
  },
  "resume-compact": {
    id: "resume-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: null,
    highlightResumeAction: false,
    showWordmark: false,
    showAvailability: false,
    showBackToTop: true,
  },
  "contact-compact": {
    id: "contact-compact",
    mode: "compact",
    showTopCurve: false,
    cta: null,
    inlinePrompt: null,
    highlightResumeAction: false,
    showWordmark: false,
    showAvailability: false,
    showBackToTop: true,
    omitContactNavLink: true,
  },
};

/** Ordered navigation IDs rendered in the global footer (existing routes only). */
export const FOOTER_NAV_ROUTE_IDS = [
  "home",
  "work",
  "about",
  "services",
  "skills",
  "resume",
  "contact",
] as const;

export const footerConfig = {
  creditText: `Designed and developed by ${siteConfig.name}`,
  wordmarkText: siteConfig.name.toUpperCase(),
  backToTopLabel: "Back to top",
  motion: {
    revealStart: "top 86%",
    headlineDuration: 0.9,
    headlineStagger: 0.085,
    dividerDuration: 0.85,
    buttonDuration: 0.72,
    metaDuration: 0.62,
    buttonParallaxPx: 20,
  },
} as const;
