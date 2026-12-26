import type {
  AboutRelatedDestination,
  PersonalInterestCategory,
  WorkingPrincipleCategory,
} from "@/types/personal";

/**
 * Centralized section & motion configuration for Personal Identity, Philosophy,
 * Values, Beyond Coding, Lifestyle Photography, Future Direction & About Conclusion
 * (Prompt 25 Sections 84–85).
 *
 * Content-dependent sections automatically omit themselves when zero approved
 * published records exist — setting `enabled: true` NEVER renders empty shells.
 */
export const personalIdentityConfig = {
  philosophy: {
    enabled: true,
    theme: "dark" as const,
    manifestoEnabled: true,
    scrollEmphasisEnabled: true,
    defaultEyebrow: "My Philosophy",
  },
  values: {
    enabled: true,
    sectionLabel: "What drives me",
    headline: "The principles behind the work.",
    supportingCopy:
      "How curiosity, technical judgment, and restraint shape engineering and product decisions.",
    layout: "editorial-list" as const,
    expandable: true,
    allowMultipleExpanded: false,
  },
  workingPrinciples: {
    enabled: true,
    sectionLabel: "How I work",
    headline: "Working principles",
    desktopColumns: 3 as const,
  },
  beyondCoding: {
    enabled: true,
    defaultEyebrow: "Beyond Coding",
    defaultHeadline: "Life outside the screen.",
    defaultSupportingCopy:
      "Interests and perspectives outside engineering that keep the work grounded.",
  },
  interests: {
    enabled: true,
    layout: "editorial-list" as const,
    floatingPreviewEnabled: true,
    marqueeEnabled: false,
  },
  photography: {
    enabled: true,
    sectionLabel: "A different perspective",
    headline: "Life in frames",
    layout: "asymmetric" as const,
    lightboxEnabled: true,
    parallaxEnabled: true,
    parallaxStrength: 0.06,
  },
  futureDirection: {
    enabled: true,
    theme: "off-white" as const,
    defaultEyebrow: "Looking ahead",
  },
  signatureStatement: {
    enabled: true,
    alignment: "left" as const,
  },
  conclusion: {
    enabled: true,
    theme: "dark" as const,
    sectionLabel: "What’s next?",
    headline: "Let’s build something meaningful.",
    supportingStatement:
      "Have an engineering challenge, a product idea, or an opportunity to discuss? Explore recent work or reach out directly.",
    contactLabel: "Get in touch",
    contactHref: "/contact",
    contactTransitionTitle: "Contact",
    curveEnabled: true,
    magneticButtonEnabled: true,
    buttonParallaxEnabled: true,
  },
  chapterNavigation: {
    enabled: true,
    minimumChapters: 3,
    /** Positive pixel height subtracted by scrollToAnchor so sections land cleanly below the sticky chapter bar */
    headerOffsetPx: 92,
  },
} as const;

export const personalMotionConfig = {
  philosophyHeadlineDuration: 1.0,
  philosophyHeadlineStagger: 0.1,
  manifestoRevealDuration: 0.85,
  valueRevealDuration: 0.7,
  valueStagger: 0.08,
  valueExpandDuration: 0.48,
  valueCollapseDuration: 0.34,
  valueHoverDuration: 0.35,
  interestRevealDuration: 0.75,
  interestPreviewDuration: 0.4,
  interestMarqueeSpeed: 35,
  photoRevealDuration: 1.0,
  photoRevealStagger: 0.14,
  photoInitialScale: 1.08,
  photoParallaxStrength: 0.06,
  photoParallaxScrub: 0.8,
  signatureDuration: 1.1,
  conclusionHeadlineDuration: 1.0,
  conclusionButtonDuration: 0.65,
  conclusionButtonParallaxPx: 42,
} as const;

export const WORKING_PRINCIPLE_CATEGORY_LABELS: Record<WorkingPrincipleCategory, string> = {
  engineering: "Engineering",
  design: "Design",
  collaboration: "Collaboration",
  learning: "Learning",
  "product-thinking": "Product thinking",
  delivery: "Delivery",
};

export const PERSONAL_INTEREST_CATEGORY_LABELS: Record<PersonalInterestCategory, string> = {
  technology: "Technology",
  reading: "Reading",
  entrepreneurship: "Entrepreneurship",
  photography: "Photography",
  music: "Music",
  travel: "Travel",
  fitness: "Fitness",
  sports: "Sports",
  design: "Design",
  creative: "Creative experimentation",
  learning: "Learning",
  community: "Community",
};

/**
 * Verified canonical internal routes available for About conclusion related navigation.
 * Strictly excludes nonexistent pages or unverified resume PDF downloads.
 */
export const VERIFIED_ABOUT_RELATED_ROUTES: readonly AboutRelatedDestination[] = [
  {
    id: "work",
    label: "Explore my work",
    description: "Selected engineering platforms, AI tools, and digital products.",
    href: "/work",
    transitionTitle: "Work",
  },
  {
    id: "skills",
    label: "Skills & technologies",
    description: "Engineering disciplines, core stack architecture, and technical focus.",
    href: "/skills",
    transitionTitle: "Skills",
  },
  {
    id: "experience",
    label: "Professional experience",
    description: "Career overview, technical contributions, and academic foundation.",
    href: "/experience",
    transitionTitle: "Experience",
  },
  {
    id: "resume",
    label: "Resume & CV",
    description: "Recruiter-ready profile, ATS download, and verified qualifications.",
    href: "/resume",
    transitionTitle: "Resume",
  },
  {
    id: "contact",
    label: "Get in touch",
    description: "Start a direct conversation about roles, builds, or collaborations.",
    href: "/contact",
    transitionTitle: "Contact",
  },
] as const;

export const VALID_PORTFOLIO_INTERNAL_ROUTES = new Set<string>([
  "/",
  "/about",
  "/work",
  "/experience",
  "/resume",
  "/contact",
  "/skills",
  "/services",
  "/playground",
]);
