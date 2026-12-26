import type { ServiceDeliverableTier } from "@/types/service";

export const DELIVERABLE_TIER_LABELS: Readonly<Record<ServiceDeliverableTier, string>> = {
  typical: "Typical",
  optional: "Optional",
  "project-dependent": "Project-dependent",
};

/**
 * Centralized Services Page configuration (Prompt 28 Section 88).
 */
export const servicesConfig = {
  enabled: true,
  accordion: {
    mode: "single" as const,
    allowCollapseAll: true,
    defaultExpandedService: "first-published" as const,
    supportDeepLinks: true,
  },
  floatingPreview: {
    enabled: true,
    desktopOnly: true,
    width: 380,
    followDuration: 0.45,
  },
  featuredService: {
    enabled: true,
    requireApprovedFeaturedService: true,
  },
  homepagePreview: {
    enabled: true,
    maximumServices: 4,
  },
  contact: {
    route: "/contact",
    includeServiceContext: true,
  },
  /** Sticky index disabled by default: numbered ServiceIndex + single-open accordion keeps navigation clean */
  stickyIndex: {
    enabled: false,
  },
  /** Commercial pricing & booking disabled until explicitly approved */
  pricing: {
    enabled: false,
  },
  booking: {
    enabled: false,
  },
  hero: {
    eyebrow: "Services",
    headline: "I can help you\nbuild what's next.",
    supportingDescription:
      "I bring together software engineering, creative development, and practical AI integration to turn ideas into dependable digital products.",
    arrowLabel: "Scroll to services overview",
  },
  introduction: {
    eyebrow: "What I Can Do For You",
    statement:
      "Good digital products begin with understanding the problem, choosing the right architecture, and building with intention.",
  },
  relatedWork: {
    eyebrow: "Selected Evidence",
    headline: "Ideas brought\nto life.",
    ctaLabel: "Explore all work",
  },
  homepagePreviewCopy: {
    eyebrow: "What I Do",
    headline: "Building digital products\nwith purpose.",
    ctaLabel: "Explore services",
  },
  contactTransition: {
    eyebrow: "Start a Conversation",
    headline: "Have something\nin mind?",
    supportingCopy:
      "Have a product idea, a technical challenge, or a potential collaboration? Start a conversation.",
    ctaLabel: "Get in touch",
    relatedLinks: [
      {
        label: "Explore selected work",
        description: "Case studies spanning full-stack apps and AI systems.",
        href: "/work",
        transitionTitle: "Work",
      },
      {
        label: "Skills & technologies",
        description: "Interactive technical stack and discipline constellation.",
        href: "/skills",
        transitionTitle: "Skills",
      },
      {
        label: "About Sumit",
        description: "Engineering philosophy, background, and core principles.",
        href: "/about",
        transitionTitle: "About",
      },
      {
        label: "Career experience",
        description: "Professional timeline, education, and credentials.",
        href: "/experience",
        transitionTitle: "Experience",
      },
    ],
  },
  seo: {
    title: "Services",
    canonicalPath: "/services",
    publishedDescription:
      "Explore Sumit Thakur's approved software engineering, creative web development, and digital product services.",
    unpublishedDescription:
      "Explore Sumit Thakur's independent software engineering focus, published projects, and ways to start a technical conversation.",
  },
} as const;

/**
 * Centralized Services motion configuration (Prompt 28 Section 89).
 */
export const servicesMotionConfig = {
  heroHeadlineDuration: 1.05,
  heroHeadlineStagger: 0.1,
  heroDescriptionDuration: 0.7,
  dividerRevealDuration: 0.85,
  serviceRowRevealDuration: 0.65,
  serviceRowStagger: 0.07,
  serviceHoverDisplacement: 12,
  serviceHoverDuration: 0.35,
  accordionExpandDuration: 0.55,
  accordionCollapseDuration: 0.45,
  accordionContentDisplacement: 18,
  indicatorDuration: 0.35,
  previewEnterDuration: 0.4,
  previewSwitchDuration: 0.45,
  previewFollowDuration: 0.45,
  mediaRevealDuration: 1.05,
  mediaInitialScale: 1.06,
  mediaParallaxDistance: 35,
  mediaParallaxScrub: 1,
  magneticDisplacement: 15,
  magneticInnerDisplacement: 6,
} as const;
