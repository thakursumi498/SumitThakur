import type { FAQCategoryId, FAQCategoryRecord } from "@/types/faq";

export const FAQ_CATEGORIES: readonly FAQCategoryRecord[] = [
  {
    id: "general",
    label: "General",
    shortLabel: "General",
    description: "Core questions about background, projects, and starting a conversation.",
    displayOrder: 1,
  },
  {
    id: "services",
    label: "Services",
    shortLabel: "Services",
    description: "Questions about approved web, product, and AI engineering disciplines.",
    displayOrder: 2,
  },
  {
    id: "technical",
    label: "Technical Capabilities",
    shortLabel: "Technical",
    description: "Architecture choices, existing codebases, accessibility, and performance.",
    displayOrder: 3,
  },
  {
    id: "process",
    label: "Project Process",
    shortLabel: "Process",
    description: "How requirements, feedback, evaluation, and handover progress.",
    displayOrder: 4,
  },
  {
    id: "collaboration",
    label: "Collaboration",
    shortLabel: "Collaboration",
    description: "Working alongside founders, designers, and engineering teams.",
    displayOrder: 5,
  },
  {
    id: "delivery-support",
    label: "Delivery & Handover",
    shortLabel: "Delivery",
    description: "Documentation, deployment preparation, and post-handover clarity.",
    displayOrder: 6,
  },
  {
    id: "commercial",
    label: "Commercial Questions",
    shortLabel: "Commercial",
    description: "Owner-approved engagement scope and commercial notes only.",
    displayOrder: 7,
  },
] as const;

export const FAQ_CATEGORY_MAP: ReadonlyMap<FAQCategoryId, FAQCategoryRecord> = new Map(
  FAQ_CATEGORIES.map((c) => [c.id, c])
);

/**
 * Centralized FAQ configuration (Prompt 30 Section 72).
 */
export const faqConfig = {
  enabled: true,
  sectionAnchor: "faq",
  accordion: {
    mode: "multiple" as const,
    defaultExpandedIds: [] as readonly string[],
  },
  categories: {
    enabled: true,
    minimumQuestions: 6,
    showCounts: true,
  },
  search: {
    enabled: true,
    minimumQuestions: 12,
    placeholder: "Find an answer...",
  },
  deepLinks: {
    enabled: true,
    expandTargetQuestion: true,
  },
  relatedContent: {
    enabled: true,
    publishedOnly: true,
  },
  emptyState: {
    title: "No matching questions.",
    description: "Try a different search or explore all questions.",
    resetLabel: "Show all questions",
    showContactLink: true,
    contactLabel: "Ask me directly",
  },
  intro: {
    eyebrow: "Frequently Asked Questions",
    headline: "A few things\nyou might want\nto know.",
    supportingCopy:
      "Clear, direct answers around engineering disciplines, project workflow, and ways to collaborate.",
    contactPrompt: "Have a specific question?",
    contactLabel: "Get in touch",
  },
  /** Default false per Prompt 30 Section 77 (personal portfolios generally do not qualify for FAQ rich results) */
  structuredData: {
    emitFaqPageSchema: false,
  },
} as const;

/**
 * Centralized FAQ motion configuration (Prompt 30 Section 73).
 */
export const faqMotionConfig = {
  faqHeadingDuration: 1.0,
  faqHeadingStagger: 0.09,
  faqRowRevealDuration: 0.7,
  faqRowRevealDisplacement: 20,
  faqOpenDuration: 0.45,
  faqCloseDuration: 0.35,
  faqAnswerDisplacement: 10,
  faqIconDuration: 0.3,
  faqHoverDisplacement: 6,
  faqFilterDuration: 0.35,
} as const;
